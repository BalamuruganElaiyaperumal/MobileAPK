import { useEffect, useState } from "react";
import apiClient from "../api/client";
import { useNavigate } from "react-router-dom";

import {
  FaEnvelope,
  FaLock,
  FaUser,
  FaBuilding,
  FaPhone,
  FaStore,
  FaMapMarkerAlt,
} from "react-icons/fa";

function Register() {
  const [user, setUser] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    ownerName: "",
    businessName: "",
    mobileNo: "",
    role: "SHOP",
    address: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  if (!message) return;

  const timer = setTimeout(() => {
    setMessage("");
    setMessageType("");
  }, 3000);

  return () => clearTimeout(timer);
}, [message]);

  const navigate = useNavigate();

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setMessage("");
        setMessageType("");
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  const handleChange = (e) => {
    setUser((previousUser) => ({
      ...previousUser,
      [e.target.name]: e.target.value,
    }));

    if (messageType === "error") {
      setMessage("");
      setMessageType("");
    }
  };

  const handleRegister = async () => {
    setMessage("");
    setMessageType("");

    if (user.password !== user.confirmPassword) {
      setMessage(
        "Password and Confirm Password do not match"
      );
      setMessageType("error");
      return;
    }

    const payload = {
      email: user.email,
      password: user.password,
      ownerName: user.ownerName,
      businessName: user.businessName,
      mobileNo: user.mobileNo,
      address: user.address,
      role: user.role,
      activeStatus: true,
    };

    setLoading(true);

    try {
      const response = await apiClient.post(
        "/users/save",
        payload
      );

      if (response.data?.statusCode === 1) {
        setMessage(
          response.data.errorDescription ||
            response.data.message ||
            "Registration Failed"
        );

        setMessageType("error");
        return;
      }

      setMessage(
        response.data.message ||
          "User Registered Successfully"
      );

      setMessageType("success");

      localStorage.setItem(
        "hasRegistered",
        "true"
      );

      setUser({
        email: "",
        password: "",
        confirmPassword: "",
        ownerName: "",
        businessName: "",
        mobileNo: "",
        role: "SHOP",
        address: "",
      });

      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (error) {
      console.error("FULL ERROR:", error);

      const errorMessage =
        error.response?.data?.errorDescription ||
        error.response?.data?.message ||
        error.message ||
        "Registration Failed";

      setMessage(errorMessage);
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>
        {`
          * {
            box-sizing: border-box;
          }

          html,
          body,
          #root {
            margin: 0;
            width: 100%;
            min-height: 100%;
          }

          body {
            margin: 0;
          }


          /* =========================
             PAGE BACKGROUND
          ========================= */

          .register-page {
            min-height: 100vh;
            width: 100%;

            display: flex;
            justify-content: center;
            align-items: center;

            padding: 30px 20px;

            background-image:
              url("/images/market-bg.png");

            background-size: cover;
            background-position: center center;
            background-repeat: no-repeat;
          }


          /* =========================
             REGISTRATION CARD
          ========================= */

          .register-card {
            width: 100%;
            max-width: 760px;

            background:
              rgba(255, 255, 255, 0.92);

            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);

            border-radius: 15px;

            padding: 30px;

            box-shadow:
              0 10px 30px
              rgba(0, 0, 0, 0.3);
          }


          .register-title {
            text-align: center;

            margin-top: 0;
            margin-bottom: 20px;

            color: #1e293b;
          }


          /* =========================
             MESSAGE
          ========================= */

          .register-message {
            margin-bottom: 15px;
            padding: 12px;

            border-radius: 8px;

            text-align: center;
            color: white;
          }

          .register-message.success {
            background-color: #16a34a;
          }

          .register-message.error {
            background-color: #dc2626;
          }


          /* =========================
             FORM GRID
          ========================= */

          .register-grid {
            display: grid;

            grid-template-columns:
              1fr 1fr;

            gap: 15px;
          }


          /* =========================
             INPUT
          ========================= */

          .input-wrapper {
            position: relative;
            width: 100%;
          }


          .input-icon {
            position: absolute;

            left: 12px;
            top: 50%;

            transform:
              translateY(-50%);

            color: #6b7280;

            font-size: 15px;

            z-index: 2;

            pointer-events: none;
          }


          .register-input {
            width: 100%;

            height: 42px;

            padding:
              10px 12px 10px 40px;

            border:
              1px solid #d1d5db;

            border-radius: 8px;

            background: white;

            font-size: 14px;

            outline: none;
          }


          .register-input:focus {
            border-color: #2563eb;
          }


          /* =========================
             ADDRESS
          ========================= */

          .address-wrapper {
            position: relative;

            grid-column:
              1 / span 2;
          }


          .address-icon {
            position: absolute;

            left: 12px;
            top: 14px;

            color: #6b7280;

            font-size: 15px;

            z-index: 2;

            pointer-events: none;
          }


          .address-input {
            width: 100%;

            height: 80px;

            padding:
              12px 12px 12px 40px;

            border:
              1px solid #d1d5db;

            border-radius: 8px;

            font-family: inherit;
            font-size: 14px;

            resize: none;

            outline: none;
          }


          .address-input:focus {
            border-color: #2563eb;
          }


          /* =========================
             BUTTON
          ========================= */

          .register-button {
            width: 100%;

            margin-top: 20px;

            height: 44px;

            border: none;
            border-radius: 8px;

            background: #2563eb;

            color: white;

            font-size: 16px;

            cursor: pointer;
          }


          .register-button:disabled {
            background: #93b4f5;
            cursor: not-allowed;
          }



          /* =========================
             MOBILE
          ========================= */

          @media (max-width: 600px) {

            .register-page {
              min-height: 100vh;

              align-items: center;

              padding:
                20px 15px;

              /*
                Mobile portrait screen-ku
                background crop control.
              */

              background-size: cover;

              background-position:
                center center;
            }


            .register-card {
              width: 100%;

              max-width: 420px;

              padding:
                22px 18px;

              border-radius: 14px;
            }


            .register-title {
              font-size: 24px;

              margin-bottom: 20px;
            }


            .register-grid {
              grid-template-columns: 1fr;

              gap: 12px;
            }


            .address-wrapper {
              grid-column: auto;
            }


            .register-input {
              height: 46px;

              font-size: 16px;
            }


            .address-input {
              height: 75px;

              font-size: 16px;
            }


            .register-button {
              height: 48px;

              font-size: 16px;
            }
          }


          /*
             SMALL HEIGHT PHONES
          */

          @media (
            max-width: 600px
          ) and (
            max-height: 750px
          ) {

            .register-page {
              align-items: center;

              padding-top: 15px;
              padding-bottom: 15px;
            }


            .register-card {
              padding:
                18px 16px;
            }


            .register-title {
              margin-bottom: 15px;

              font-size: 22px;
            }


            .register-grid {
              gap: 9px;
            }


            .register-input {
              height: 42px;
            }


            .address-input {
              height: 65px;
            }


            .register-button {
              margin-top: 14px;

              height: 44px;
            }
          }
        `}
      </style>


      <div className="register-page">

        <div className="register-card">

          <h2 className="register-title">
            Registration
          </h2>


          {message && (
            <div
              className={
                `register-message ${messageType}`
              }
            >
              {message}
            </div>
          )}


          <div className="register-grid">


            {/* EMAIL */}

            <div className="input-wrapper">

              <FaEnvelope
                className="input-icon"
              />

              <input
                className="register-input"
                type="email"
                name="email"
                placeholder="Email"
                value={user.email}
                onChange={handleChange}
              />

            </div>


            {/* PASSWORD */}

            <div className="input-wrapper">

              <FaLock
                className="input-icon"
              />

              <input
                className="register-input"
                type="password"
                name="password"
                placeholder="Password"
                value={user.password}
                onChange={handleChange}
              />

            </div>


            {/* CONFIRM PASSWORD */}

            <div className="input-wrapper">

              <FaLock
                className="input-icon"
              />

              <input
                className="register-input"
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={user.confirmPassword}
                onChange={handleChange}
              />

            </div>


            {/* OWNER NAME */}

            <div className="input-wrapper">

              <FaUser
                className="input-icon"
              />

              <input
                className="register-input"
                type="text"
                name="ownerName"
                placeholder="Owner Name"
                value={user.ownerName}
                onChange={handleChange}
              />

            </div>


            {/* BUSINESS NAME */}

            <div className="input-wrapper">

              <FaBuilding
                className="input-icon"
              />

              <input
                className="register-input"
                type="text"
                name="businessName"
                placeholder="Shop Name"
                value={user.businessName}
                onChange={handleChange}
              />

            </div>


            {/* MOBILE NUMBER */}

            <div className="input-wrapper">

              <FaPhone
                className="input-icon"
              />

              <input
                className="register-input"
                type="tel"
                inputMode="numeric"
                name="mobileNo"
                placeholder="Mobile Number"
                value={user.mobileNo}
                onChange={handleChange}
              />

            </div>


            {/* ROLE */}

            <div className="input-wrapper">

              <FaStore
                className="input-icon"
              />

              <select
                className="register-input"
                name="role"
                value={user.role}
                onChange={handleChange}
              >
                <option value="SHOP">
                  SHOP
                </option>

                <option value="HOTEL">
                  HOTEL
                </option>

                <option value="MANDAPAM">
                  MANDAPAM
                </option>

                <option value="BAR">
                  BAR
                </option>

              </select>

            </div>


            {/* ADDRESS */}

            <div className="address-wrapper">

              <FaMapMarkerAlt
                className="address-icon"
              />

              <textarea
                className="address-input"
                name="address"
                placeholder="Address"
                value={user.address}
                onChange={handleChange}
              />

            </div>

          </div>


          <button
            type="button"
            className="register-button"
            onClick={handleRegister}
            disabled={loading}
          >
            {loading
              ? "Registering..."
              : "Register"}
          </button>

        </div>

      </div>
    </>
  );
}

export default Register;