import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaBuilding,
  FaPhone,
  FaMapMarkerAlt,
  FaUserTag,
  FaEdit,
  FaSave,
  FaTimes,
} from "react-icons/fa";

import apiClient from "../api/client";

import "./Profile.css";


function Profile() {

  const navigate = useNavigate();


  /* =========================
     STATE
  ========================= */

  const [profile, setProfile] = useState({
    userCode: "",
    email: "",
    ownerName: "",
    businessName: "",
    mobileNo: "",
    address: "",
    role: "",
    activeStatus: true,
  });


  const [originalProfile, setOriginalProfile] =
    useState(null);


  const [loading, setLoading] =
    useState(true);


  const [saving, setSaving] =
    useState(false);


  const [editMode, setEditMode] =
    useState(false);


  const [message, setMessage] =
    useState("");


  const [messageType, setMessageType] =
    useState("");


  const userCode =
    localStorage.getItem("userCode");


  /* =========================
     MESSAGE AUTO HIDE
  ========================= */

  useEffect(() => {

    if (!message) {
      return;
    }


    const timer = setTimeout(() => {

      setMessage("");
      setMessageType("");

    }, 3000);


    return () => clearTimeout(timer);

  }, [message]);


  /* =========================
     LOAD PROFILE
  ========================= */

  const loadProfile = async () => {

    if (!userCode) {

      setMessage(
        "User code not found. Please login again."
      );

      setMessageType("error");

      setLoading(false);

      return;
    }


    try {

      setLoading(true);


      const response =
        await apiClient.post(
          "/users/check",
          {
            userCode: userCode,
          }
        );


      console.log(
        "PROFILE RESPONSE:",
        response.data
      );


      if (response.data?.statusCode === 1) {

        setMessage(
          response.data?.errorDescription ||
          response.data?.message ||
          "Unable to load profile"
        );

        setMessageType("error");

        return;
      }


      const data =
        response.data?.responseContent;


      if (!data) {

        setMessage(
          "Profile data not found"
        );

        setMessageType("error");

        return;
      }


      const profileData = {

        userCode:
          data.userCode || "",

        email:
          data.email || "",

        ownerName:
          data.ownerName || "",

        businessName:
          data.businessName || "",

        mobileNo:
          data.mobileNo || "",

        address:
          data.address || "",

        role:
          data.role || "",

        activeStatus:
          data.activeStatus ?? true,

      };


      setProfile(profileData);

      setOriginalProfile(profileData);


    } catch (error) {

      console.error(
        "PROFILE LOAD ERROR:",
        error
      );


      setMessage(
        error.response?.data?.errorDescription ||
        error.response?.data?.message ||
        "Unable to load profile"
      );

      setMessageType("error");


    } finally {

      setLoading(false);

    }

  };


  /* =========================
     INITIAL LOAD
  ========================= */

  useEffect(() => {

    loadProfile();

  }, []);


  /* =========================
     INPUT CHANGE
  ========================= */

  const handleChange = (e) => {

    const {
      name,
      value,
    } = e.target;


    setProfile((previous) => ({

      ...previous,

      [name]: value,

    }));


    if (messageType === "error") {

      setMessage("");

      setMessageType("");

    }

  };


  /* =========================
     EDIT
  ========================= */

  const handleEdit = () => {

    setOriginalProfile({
      ...profile,
    });

    setEditMode(true);

    setMessage("");

    setMessageType("");

  };


  /* =========================
     CANCEL
  ========================= */

  const handleCancel = () => {

    if (originalProfile) {

      setProfile({
        ...originalProfile,
      });

    }


    setEditMode(false);

    setMessage("");

    setMessageType("");

  };


  /* =========================
     VALIDATION
  ========================= */

  const validateProfile = () => {

    if (!profile.ownerName.trim()) {

      setMessage(
        "Please enter owner name"
      );

      setMessageType("error");

      return false;
    }


    if (!profile.businessName.trim()) {

      setMessage(
        "Please enter business name"
      );

      setMessageType("error");

      return false;
    }


    if (!profile.mobileNo.trim()) {

      setMessage(
        "Please enter mobile number"
      );

      setMessageType("error");

      return false;
    }


    if (!/^[0-9]{10}$/.test(
      profile.mobileNo.trim()
    )) {

      setMessage(
        "Mobile number must be 10 digits"
      );

      setMessageType("error");

      return false;
    }


    if (!profile.address.trim()) {

      setMessage(
        "Please enter address"
      );

      setMessageType("error");

      return false;
    }


    return true;

  };


  /* =========================
     SAVE PROFILE
  ========================= */

  const handleSave = async () => {

    if (!validateProfile()) {
      return;
    }


    try {

      setSaving(true);

      setMessage("");

      setMessageType("");


      const requestBody = {

        userCode:
          profile.userCode,

        ownerName:
          profile.ownerName.trim(),

        businessName:
          profile.businessName.trim(),

        mobileNo:
          profile.mobileNo.trim(),

        address:
          profile.address.trim(),

      };


      console.log(
        "PROFILE UPDATE REQUEST:",
        requestBody
      );


      const response =
        await apiClient.post(
          "/users/updateprofile",
          requestBody
        );


      console.log(
        "PROFILE UPDATE RESPONSE:",
        response.data
      );


      if (response.data?.statusCode === 1) {

        setMessage(
          response.data?.errorDescription ||
          response.data?.message ||
          "Profile update failed"
        );

        setMessageType("error");

        return;
      }


      setMessage(
        response.data?.message ||
        "Profile Updated Successfully"
      );

      setMessageType("success");

      setEditMode(false);


      await loadProfile();


    } catch (error) {

      console.error(
        "PROFILE UPDATE ERROR:",
        error
      );


      setMessage(
        error.response?.data?.errorDescription ||
        error.response?.data?.message ||
        "Profile update failed"
      );

      setMessageType("error");


    } finally {

      setSaving(false);

    }

  };


  /* =========================
     LOADING UI
  ========================= */

  if (loading) {

    return (

      <div className="profile-page">

        <div className="profile-loading">

          <div className="profile-spinner">
          </div>

          <p>
            Loading profile...
          </p>

        </div>

      </div>

    );

  }


  /* =========================
     UI
  ========================= */

  return (

    <div className="profile-page">


      {/* =========================
          HEADER
      ========================= */}

      <header className="profile-header">


        <button
          type="button"
          className="profile-back-button"
          onClick={() =>
            navigate("/home")
          }
        >

          <FaArrowLeft />

        </button>


        <div className="profile-header-title">

          <h1>
            My Profile
          </h1>

          <p>
            View and manage your account details
          </p>

        </div>


      </header>



      {/* =========================
          CONTENT
      ========================= */}

      <main className="profile-content">


        {/* MESSAGE */}

        {message && (

          <div
            className={
              messageType === "success"
                ? "profile-message success"
                : "profile-message error"
            }
          >

            {message}

          </div>

        )}



        <div className="profile-card">


          {/* =========================
              PROFILE TOP
          ========================= */}

          <div className="profile-card-top">


            <div className="profile-user-section">


              <div className="profile-avatar">

                <FaUser />

              </div>


              <div className="profile-user-info">

                <h2>
                  {profile.ownerName}
                </h2>

                <p>
                  {profile.businessName}
                </p>


                <span className="profile-role-badge">

                  {profile.role}

                </span>

              </div>


            </div>



            {!editMode && (

              <button
                type="button"
                className="profile-edit-button"
                onClick={handleEdit}
              >

                <FaEdit />

                Edit Profile

              </button>

            )}


          </div>



          <div className="profile-divider">
          </div>



          {/* =========================
              FORM
          ========================= */}

          <div className="profile-form-grid">


            {/* USER CODE */}

            <div className="profile-field">

              <label>

                <FaUser />

                User Code

              </label>


              <input
                type="text"
                value={profile.userCode}
                disabled
              />

            </div>



            {/* EMAIL */}

            <div className="profile-field">

              <label>

                <FaEnvelope />

                Email Address

              </label>


              <input
                type="email"
                value={profile.email}
                disabled
              />

            </div>



            {/* OWNER NAME */}

            <div className="profile-field">

              <label>

                <FaUser />

                Owner Name

              </label>


              <input
                type="text"
                name="ownerName"
                value={profile.ownerName}
                onChange={handleChange}
                disabled={!editMode}
                maxLength={100}
              />

            </div>



            {/* BUSINESS NAME */}

            <div className="profile-field">

              <label>

                <FaBuilding />

                Business Name

              </label>


              <input
                type="text"
                name="businessName"
                value={profile.businessName}
                onChange={handleChange}
                disabled={!editMode}
                maxLength={150}
              />

            </div>



            {/* MOBILE */}

            <div className="profile-field">

              <label>

                <FaPhone />

                Mobile Number

              </label>


              <input
                type="tel"
                name="mobileNo"
                value={profile.mobileNo}
                onChange={handleChange}
                disabled={!editMode}
                maxLength={10}
                inputMode="numeric"
              />

            </div>



            {/* ROLE */}

            <div className="profile-field">

              <label>

                <FaUserTag />

                Business Type

              </label>


              <input
                type="text"
                value={profile.role}
                disabled
              />

            </div>



            {/* ADDRESS */}

            <div className="profile-field profile-address-field">

              <label>

                <FaMapMarkerAlt />

                Address

              </label>


              <textarea
                name="address"
                value={profile.address}
                onChange={handleChange}
                disabled={!editMode}
                rows={4}
              />

            </div>


          </div>



          {/* =========================
              EDIT ACTIONS
          ========================= */}

          {editMode && (

            <div className="profile-actions">


              <button
                type="button"
                className="profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >

                <FaTimes />

                Cancel

              </button>


              <button
                type="button"
                className="profile-save-button"
                onClick={handleSave}
                disabled={saving}
              >

                <FaSave />

                {
                  saving
                    ? "Saving..."
                    : "Save Changes"
                }

              </button>


            </div>

          )}


        </div>


      </main>


    </div>

  );

}


export default Profile;