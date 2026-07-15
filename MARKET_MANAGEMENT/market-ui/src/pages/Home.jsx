import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  FaShoppingCart,
  FaHistory,
  FaTruck,
  FaBoxOpen,
  FaWarehouse,
  FaCheckCircle,
  FaPlusCircle,
  FaList,
  FaChartBar,
  FaChartLine,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
} from "react-icons/fa";

import apiClient from "../api/client";

import "./Home.css";


function Home() {

  const navigate = useNavigate();


  /* =========================
     STATE
  ========================= */

  const [menus, setMenus] =
    useState([]);


  const [loading, setLoading] =
    useState(true);


  const [error, setError] =
    useState("");


  const [profileOpen, setProfileOpen] =
    useState(false);


  /* =========================
     LOCAL STORAGE DATA
  ========================= */

  const role =
    localStorage.getItem("role");


  const userCode =
    localStorage.getItem("userCode");


  const token =
    localStorage.getItem("token");



  /* =========================
     MENU ICON MAP

     DB-la icon store pannala.

     menuCode base panni
     React icon display panrom.
  ========================= */

  const iconMap = {

    "001": <FaShoppingCart />,

    "002": <FaHistory />,

    "003": <FaTruck />,

    "004": <FaBoxOpen />,

    "005": <FaWarehouse />,

    "006": <FaCheckCircle />,

    "007": <FaTruck />,

    "008": <FaPlusCircle />,

    "009": <FaList />,

    "010": <FaChartBar />,

    "011": <FaChartLine />,

    "012": <FaUser />,

  };



  /* =========================
     MENU DESCRIPTION MAP
  ========================= */

  const descriptionMap = {

    "001":
      "Create and save customer orders",

    "002":
      "View your previous orders",

    "003":
      "Track your delivered orders",

    "004":
      "View pending orders for packing",

    "005":
      "Manage shop orders and confirm rates",

    "006":
      "View confirmed orders and delivery",

    "007":
      "View all delivered orders",

    "008":
      "Add new products to inventory",

    "009":
      "View and manage products",

    "010":
      "View today's sales report",

    "011":
      "View monthly business performance",

    "012":
      "View and update account details",

  };



  /* =========================
     LOAD MENUS
  ========================= */

  useEffect(() => {

    const loadMenus = async () => {

      /*
       * Login data validation
       */

      if (!token) {

        navigate(
          "/login",
          {
            replace: true,
          }
        );

        return;

      }


      if (!role) {

        setError(
          "User role not found. Please login again."
        );

        setLoading(false);

        return;

      }


      try {

        setLoading(true);
        setError("");


        /*
         * Dynamic Menu API
         */

        const response =
          await apiClient.post(
            "/menus/getbyrole",
            {
              role: role,
            }
          );


        console.log(
          "MENU RESPONSE:",
          response.data
        );


        /*
         * Backend error
         */

        if (
          response.data?.statusCode === 1
        ) {

          setError(
            response.data?.errorDescription ||
            response.data?.message ||
            "Unable to load menus"
          );

          return;

        }


        /*
         * Get menu list
         */

        const menuList =
          response.data?.responseContent;


        if (
          !Array.isArray(menuList)
        ) {

          setError(
            "Invalid menu response"
          );

          return;

        }


        /*
         * Sort by display order
         */

        const sortedMenus =
          [...menuList].sort(
            (a, b) =>
              a.displayOrder -
              b.displayOrder
          );


        setMenus(sortedMenus);


      } catch (error) {

        console.error(
          "MENU API ERROR:",
          error
        );


        setError(
          error.response?.data
            ?.errorDescription ||
          error.response?.data
            ?.message ||
          "Unable to load dashboard"
        );


      } finally {

        setLoading(false);

      }

    };


    loadMenus();


  }, [
    navigate,
    role,
    token,
  ]);



  /* =========================
     MENU CLICK
  ========================= */

  const handleMenuClick = (
    menuPath
  ) => {

    if (!menuPath) {

      console.error(
        "Menu path missing"
      );

      return;

    }


    navigate(menuPath);

  };



  /* =========================
     LOGOUT
  ========================= */

  const handleLogout = () => {

    /*
     * Remove login data
     */

    localStorage.removeItem(
      "token"
    );


    localStorage.removeItem(
      "userCode"
    );


    localStorage.removeItem(
      "role"
    );


    /*
     * Remove order temporary data
     */

    localStorage.removeItem(
      "newOrderDraft"
    );


    localStorage.removeItem(
      "editOrder"
    );


    /*
     * IMPORTANT:
     *
     * hasRegistered remove
     * panna koodadhu.
     */


    /*
     * Redirect Login
     */

    navigate(
      "/login",
      {
        replace: true,
      }
    );

  };



  /* =========================
     UI
  ========================= */

  return (

    <div className="home-page">


      {/* =========================
          HEADER
      ========================= */}

      <header className="home-header">


        <div className="header-left">

          <div className="app-logo">

            <FaWarehouse />

          </div>


          <div>

            <h1>
              Market Management
            </h1>

            <p>
              Business Dashboard
            </p>

          </div>

        </div>



        <div className="header-right">


          <div className="user-info">

            <span className="welcome-text">

              Hi, {userCode || "User"} 👋

            </span>


            <span className="role-text">

              {role}

            </span>

          </div>



          <div className="profile-wrapper">


            <button
              type="button"
              className="profile-button"
              onClick={() =>
                setProfileOpen(
                  !profileOpen
                )
              }
            >

              <FaUser />

            </button>



            {profileOpen && (

              <div className="profile-menu">


                <button
                  type="button"
                  onClick={() => {

                    setProfileOpen(false);

                    navigate(
                      "/profile"
                    );

                  }}
                >

                  <FaUser />

                  Profile

                </button>



                <button
                  type="button"
                  className="logout-button"
                  onClick={
                    handleLogout
                  }
                >

                  <FaSignOutAlt />

                  Logout

                </button>


              </div>

            )}


          </div>


        </div>


      </header>



      {/* =========================
          MAIN CONTENT
      ========================= */}

      <main className="home-content">


        {/* =========================
            WELCOME SECTION
        ========================= */}

        <section className="welcome-section">

          <div>

            <h2>
              Welcome back 👋
            </h2>

            <p>
              Manage your business operations
              from one place.
            </p>

          </div>

        </section>



        {/* =========================
            SUMMARY CARDS
        ========================= */}

        <section className="summary-grid">


          <div className="summary-card">

            <div className="summary-icon">

              <FaShoppingCart />

            </div>


            <div>

              <span>
                Today Orders
              </span>

              <h3>
                --
              </h3>

            </div>

          </div>



          <div className="summary-card">

            <div className="summary-icon">

              <FaTruck />

            </div>


            <div>

              <span>
                Pending Delivery
              </span>

              <h3>
                --
              </h3>

            </div>

          </div>


        </section>



        {/* =========================
            MENU SECTION
        ========================= */}

        <section className="menu-section">


          <div className="section-title">

            <h2>
              Quick Actions
            </h2>

            <p>
              Select an option to continue
            </p>

          </div>



          {/* LOADING */}

          {loading && (

            <div className="status-box">

              Loading dashboard...

            </div>

          )}



          {/* ERROR */}

          {!loading && error && (

            <div className="error-box">

              {error}

            </div>

          )}



          {/* EMPTY MENU */}

          {!loading &&
            !error &&
            menus.length === 0 && (

              <div className="status-box">

                No menus available for
                your account.

              </div>

            )}



          {/* DYNAMIC MENU CARDS */}

          {!loading &&
            !error &&
            menus.length > 0 && (

              <div className="menu-grid">


                {menus.map(
                  (menu) => (

                    <button
                      type="button"

                      key={
                        menu.menuCode
                      }

                      className="menu-card"

                      onClick={() =>
                        handleMenuClick(
                          menu.menuPath
                        )
                      }
                    >


                      <div className="menu-icon">

                        {
                          iconMap[
                            menu.menuCode
                          ] || <FaBars />
                        }

                      </div>



                      <div className="menu-details">

                        <h3>

                          {
                            menu.menuName
                          }

                        </h3>


                        <p>

                          {
                            descriptionMap[
                              menu.menuCode
                            ] ||
                            "Open menu"
                          }

                        </p>

                      </div>


                    </button>

                  )
                )}


              </div>

            )}


        </section>


      </main>


    </div>

  );

}


export default Home;