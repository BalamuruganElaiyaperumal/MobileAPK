import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import apiClient from "../api/client";

import {
  FaEnvelope,
  FaLock,
} from "react-icons/fa";


function Login() {

  const navigate = useNavigate();


  const [login, setLogin] = useState({
    email: "",
    password: "",
  });


  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);


  /* =========================
     MESSAGE AUTO HIDE
  ========================= */

  useEffect(() => {

    if (!message) return;


    const timer = setTimeout(() => {

      setMessage("");
      setMessageType("");

    }, 3000);


    return () => clearTimeout(timer);

  }, [message]);



  /* =========================
     INPUT CHANGE
  ========================= */

  const handleChange = (e) => {

    const { name, value } = e.target;


    setLogin((previous) => ({
      ...previous,
      [name]: value,
    }));


    if (messageType === "error") {

      setMessage("");
      setMessageType("");

    }

  };



  /* =========================
     LOGIN
  ========================= */

  const handleLogin = async () => {

    /*
     * Email validation
     */

    if (!login.email.trim()) {

      setMessage("Please enter email");
      setMessageType("error");

      return;

    }


    /*
     * Password validation
     */

    if (!login.password) {

      setMessage("Please enter password");
      setMessageType("error");

      return;

    }


    setLoading(true);
    setMessage("");
    setMessageType("");


    try {

      /*
       * Login API
       */

      const response = await apiClient.post(
        "/users/login",
        {
          email: login.email.trim(),
          password: login.password,
        }
      );


      console.log(
        "FULL LOGIN RESPONSE:",
        response
      );


      console.log(
        "LOGIN RESPONSE DATA:",
        response.data
      );



      /* =========================
         BACKEND ERROR RESPONSE
      ========================= */

      if (response.data?.statusCode === 1) {

        setMessage(
          response.data?.errorDescription ||
          response.data?.message ||
          "Login Failed"
        );

        setMessageType("error");

        return;

      }



      /* =========================
         GET RESPONSE CONTENT
      ========================= */

      const responseContent =
        response.data?.responseContent;


      console.log(
        "RESPONSE CONTENT:",
        responseContent
      );


      if (!responseContent) {

        console.error(
          "responseContent missing:",
          response.data
        );


        setMessage(
          "Invalid login response"
        );

        setMessageType("error");

        return;

      }



      /* =========================
         GET LOGIN DETAILS
      ========================= */

      const token =
        responseContent?.token;


      const userCode =
        responseContent?.userCode;


      const role =
        responseContent?.role;



      console.log(
        "LOGIN TOKEN:",
        token
      );


      console.log(
        "LOGIN USER CODE:",
        userCode
      );


      console.log(
        "LOGIN ROLE:",
        role
      );



      /* =========================
         TOKEN VALIDATION
      ========================= */

      if (!token) {

        setMessage(
          "Token missing in login response"
        );

        setMessageType("error");

        return;

      }



      /* =========================
         USER CODE VALIDATION
      ========================= */

      if (!userCode) {

        console.error(
          "UserCode missing. Backend responseContent:",
          responseContent
        );


        setMessage(
          "UserCode missing in login response"
        );

        setMessageType("error");

        return;

      }



      /* =========================
         ROLE VALIDATION
      ========================= */

      if (!role) {

        console.error(
          "Role missing. Backend responseContent:",
          responseContent
        );


        setMessage(
          "Role missing in login response"
        );

        setMessageType("error");

        return;

      }



      /* =========================
         SAVE LOGIN DATA
      ========================= */

      localStorage.setItem(
        "token",
        token
      );


      localStorage.setItem(
        "userCode",
        userCode
      );


      localStorage.setItem(
        "role",
        role
      );


      localStorage.setItem(
        "hasRegistered",
        "true"
      );



      console.log(
        "TOKEN SAVED:",
        localStorage.getItem("token")
      );


      console.log(
        "USER CODE SAVED:",
        localStorage.getItem("userCode")
      );


      console.log(
        "ROLE SAVED:",
        localStorage.getItem("role")
      );



      /* =========================
         SUCCESS MESSAGE
      ========================= */

      setMessage(
        response.data?.message ||
        "Login Successful"
      );


      setMessageType("success");



      /* =========================
         REDIRECT
      ========================= */

      setTimeout(() => {

        navigate(
          "/home",
          {
            replace: true,
          }
        );

      }, 1000);


    } catch (error) {

      console.error(
        "LOGIN API ERROR:",
        error
      );


      console.error(
        "LOGIN ERROR RESPONSE:",
        error.response?.data
      );


      setMessage(
        error.response?.data?.errorDescription ||
        error.response?.data?.message ||
        error.message ||
        "Login Failed"
      );


      setMessageType("error");


    } finally {

      setLoading(false);

    }

  };



  /* =========================
     ENTER KEY LOGIN
  ========================= */

  const handleKeyDown = (e) => {

    if (e.key === "Enter" && !loading) {

      handleLogin();

    }

  };



  /* =========================
     STYLES
  ========================= */

  const inputStyle = {

    width: "100%",

    padding: "12px 12px 12px 40px",

    border: "1px solid #d1d5db",

    borderRadius: "8px",

    boxSizing: "border-box",

    fontSize: "16px",

  };


  const inputWrapperStyle = {

    position: "relative",

  };


  const iconStyle = {

    position: "absolute",

    left: "12px",

    top: "50%",

    transform: "translateY(-50%)",

    color: "#6b7280",

    pointerEvents: "none",

  };



  /* =========================
     UI
  ========================= */

  return (

    <div
      style={{

        minHeight: "100vh",

        display: "flex",

        justifyContent: "center",

        alignItems: "center",

        padding: "20px",

        background:
          "linear-gradient(135deg, #f8fafc, #e2e8f0)",

      }}
    >


      <div
        style={{

          width: "100%",

          maxWidth: "450px",

          background: "#fff",

          borderRadius: "15px",

          padding: "30px",

          boxShadow:
            "0 10px 30px rgba(0,0,0,0.15)",

        }}
      >


        <h2
          style={{

            textAlign: "center",

            marginBottom: "20px",

          }}
        >

          Login

        </h2>



        {/* =========================
            MESSAGE
        ========================= */}

        {message && (

          <div
            style={{

              marginBottom: "15px",

              padding: "10px",

              borderRadius: "8px",

              textAlign: "center",

              color: "#fff",

              backgroundColor:
                messageType === "success"
                  ? "#16a34a"
                  : "#dc2626",

            }}
          >

            {message}

          </div>

        )}



        {/* =========================
            EMAIL
        ========================= */}

        <div style={inputWrapperStyle}>

          <FaEnvelope
            style={iconStyle}
          />


          <input
            style={inputStyle}

            type="email"

            name="email"

            placeholder="Email"

            autoComplete="email"

            value={login.email}

            onChange={handleChange}

            onKeyDown={handleKeyDown}
          />

        </div>



        {/* =========================
            PASSWORD
        ========================= */}

        <div
          style={{

            ...inputWrapperStyle,

            marginTop: "15px",

          }}
        >

          <FaLock
            style={iconStyle}
          />


          <input
            style={inputStyle}

            type="password"

            name="password"

            placeholder="Password"

            autoComplete="current-password"

            value={login.password}

            onChange={handleChange}

            onKeyDown={handleKeyDown}
          />

        </div>



        {/* =========================
            LOGIN BUTTON
        ========================= */}

        <button
          type="button"

          onClick={handleLogin}

          disabled={loading}

          style={{

            width: "100%",

            marginTop: "20px",

            padding: "12px",

            border: "none",

            borderRadius: "8px",

            background:
              loading
                ? "#86c99b"
                : "#16a34a",

            color: "#fff",

            fontSize: "16px",

            cursor:
              loading
                ? "not-allowed"
                : "pointer",

          }}
        >

          {
            loading
              ? "Logging in..."
              : "Login"
          }

        </button>



        {/* =========================
            REGISTER
        ========================= */}

        <p
          style={{

            textAlign: "center",

            marginTop: "15px",

          }}
        >

          Don't have an account?


          <span
            style={{

              color: "#2563eb",

              cursor: "pointer",

              marginLeft: "5px",

            }}

            onClick={() =>
              navigate(
                "/register",
                {
                  replace: true,
                }
              )
            }
          >

            Register

          </span>

        </p>


      </div>

    </div>

  );

}


export default Login;