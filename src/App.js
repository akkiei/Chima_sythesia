import React, { useState } from "react";
import axios from "axios";
import "./App.css";
import Loader from "./components/loader";

function App() {
  const [formData, setFormData] = useState({
    title: "Company Introduction Video",
    description: "A video explaining the company, product, and target group.",
    companyInfo: "",
    productInfo: "",
    targetGroupProfile: "",
    avatar: "",
    background: "",
  });

  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const avatars = [
    { name: "Ada", id: "49dc8f46-8c08-45f1-8608-57069c173827" },
    { name: "Ada", id: "440548a8-4701-402f-afdb-6d32a851a3a6" },
    { name: "Alex", id: "a4a94e53-0691-4237-9aec-a75ee29bca97" },
    { name: "Alex", id: "2f17a7d7-bba5-4cc8-9c4e-c9e91c81dad5" },
    { name: "Francesca", id: "4e904b0a-f86d-47be-b654-adc6a6db6511" },
    { name: "Francesca", id: "43c4ce9a-2e53-48b9-9317-204b203b09ba" },
    { name: "Jaz", id: "a963cf0f-023c-408c-a1df-48c7d6183100" },
    { name: "Jaz", id: "894c9b8a-e3a7-40b7-b7e6-7441faceb46e" },
    { name: "Joshua", id: "1706b274-9d21-4985-a558-35b3d6f704e4" },
    { name: "Joshua", id: "0d2356ca-b688-419a-b08b-9264e5a6a94e" },
  ];

  const solidBackgrounds = [
    { name: "Off White", value: "off_white" },
    { name: "Warm White", value: "warm_white" },
    { name: "Light Pink", value: "light_pink" },
    { name: "Soft Pink", value: "soft_pink" },
    { name: "Light Blue", value: "light_blue" },
    { name: "Dark Blue", value: "dark_blue" },
    { name: "Soft Cyan", value: "soft_cyan" },
    { name: "Strong Cyan", value: "strong_cyan" },
    { name: "Light Orange", value: "light_orange" },
    { name: "Soft Orange", value: "soft_orange" },
  ];

  const imageBackgrounds = [
    { name: "White Studio", value: "white_studio" },
    { name: "White Cafe", value: "white_cafe" },
    { name: "Luxury Lobby", value: "luxury_lobby" },
    { name: "Large Window", value: "large_window" },
    { name: "White Meeting Room", value: "white_meeting_room" },
    { name: "Open Office", value: "open_office" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setVideoUrl("");

    const scriptText = `Welcome to our company! Here is some information about us: ${formData.companyInfo}. Our product, ${formData.productInfo}, is designed to meet your needs. Based on your profile as ${formData.targetGroupProfile}, we believe this product will be highly beneficial for you. We invite you to learn more about our product and how it can help you.`;

    try {
      const response = await axios.post(
        "https://api.synthesia.io/v2/videos",
        {
          test: false,
          visibility: "private",
          title: formData.title,
          description: formData.description,
          input: [
            {
              avatarSettings: {
                horizontalAlign: "center",
                scale: 1,
                style: "rectangular",
                seamless: false,
              },
              backgroundSettings: {
                videoSettings: {
                  shortBackgroundContentMatchMode: "freeze",
                  longBackgroundContentMatchMode: "trim",
                },
              },
              scriptText,
              avatar: formData.avatar,
              background: formData.background,
            },
          ],
        },
        {
          headers: {
            Authorization: `${process.env.REACT_APP_SYNTHESIA_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );
      const videoId = response.data.id;

      // Polling to check video status
      const checkVideoStatus = async () => {
        try {
          const statusResponse = await axios.get(
            `https://api.synthesia.io/v2/videos/${videoId}`,
            {
              headers: {
                Authorization: `${process.env.REACT_APP_SYNTHESIA_API_KEY}`,
              },
            }
          );

          if (statusResponse.data.status === "complete") {
            setVideoUrl(statusResponse.data.download);
            setLoading(false);
          } else {
            setTimeout(checkVideoStatus, 5000);
          }
        } catch (statusError) {
          console.error("Error checking video status:", statusError);
          setLoading(false);
          setError("Error checking video status.");
        }
      };

      checkVideoStatus();
    } catch (error) {
      console.error("Error generating video:", error);
      setLoading(false);
      setError("Error generating video.");
    }
  };

  return (
    <div className="App">
      <h1>Synthesia Video Generator</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Title:
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Description:
          <input
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Company Info:
          <textarea
            name="companyInfo"
            value={formData.companyInfo}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Product Info:
          <textarea
            name="productInfo"
            value={formData.productInfo}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Target Group Profile:
          <textarea
            name="targetGroupProfile"
            value={formData.targetGroupProfile}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Avatar:
          <select
            name="avatar"
            value={formData.avatar}
            onChange={handleChange}
            required
          >
            <option value="">Select an Avatar</option>
            {avatars.map((avatar) => (
              <option key={avatar.id} value={avatar.id}>
                {avatar.name} ({avatar.id})
              </option>
            ))}
          </select>
        </label>
        <label>
          Background:
          <select
            name="background"
            value={formData.background}
            onChange={handleChange}
            required
          >
            <option value="">Select a Background</option>
            <optgroup label="Solid">
              {solidBackgrounds.map((background) => (
                <option key={background.value} value={background.value}>
                  {background.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Image">
              {imageBackgrounds.map((background) => (
                <option key={background.value} value={background.value}>
                  {background.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <button type="submit" disabled={loading}>
          Generate Video
        </button>
      </form>
      {loading && <Loader />}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {videoUrl && (
        <div>
          <h2>Download your video:</h2>
          <h4>404 Link not found! LOL :D</h4>
          {/* <a href={videoUrl} download="synthesia_video.mp4"> */}
            {/* Download Video */}
          {/* </a> */}
        </div>
      )}
    </div>
  );
}

export default App;
