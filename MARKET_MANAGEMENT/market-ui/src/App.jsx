import {
  useEffect,
  useState,
} from "react";

import apiClient from "./api/client";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";


/* ========================================
   AUTHENTICATION PAGES
======================================== */

import Register from "./pages/Register";
import Login from "./pages/Login";


/* ========================================
   HOME PAGE
======================================== */

import Home from "./pages/Home";


/* ========================================
   ORDER PAGES
======================================== */

import NewOrder from "./pages/orders/NewOrder";
import OrderHistory from "./pages/orders/OrderHistory";
import MyDeliveries from "./pages/orders/MyDeliveries";


/* ========================================
   WAREHOUSE PAGES
======================================== */

import PackingList from "./pages/warehouse/PackingList";
import WarehouseOrders from "./pages/warehouse/WarehouseOrders";
import ConfirmedOrders from "./pages/warehouse/ConfirmedOrders";
import DeliveredOrders from "./pages/warehouse/DeliveredOrders";


/* ========================================
   PRODUCT PAGES
======================================== */

import AddProduct from "./pages/products/AddProduct";
import ProductList from "./pages/products/AddProductList";


/* ========================================
   REPORT PAGES
======================================== */

import DailySales from "./pages/reports/DailySales";
import MonthlySales from "./pages/reports/MonthlySales";


/* ========================================
   PROFILE PAGE
======================================== */

import Profile from "./pages/Profile";



/* ========================================
   CLEAR ONLY LOGIN SESSION

   IMPORTANT:

   hasRegistered remove panna koodadhu.

   Reason:

   Token expire aana
   Login page poganum.

   Register page pogakoodadhu.
======================================== */

const clearLoginSession = () => {

  localStorage.removeItem(
    "token"
  );

  localStorage.removeItem(
    "userCode"
  );

  localStorage.removeItem(
    "newOrderDraft"
  );

  localStorage.removeItem(
    "editOrder"
  );

  localStorage.removeItem("role");

};



/* ========================================
   CHECK JWT TOKEN EXPIRY

   TRUE:
   Token expired or invalid.

   FALSE:
   Token valid.
======================================== */

const isTokenExpired = (token) => {

  try {

    /*
     * Token illa na
     * expired / invalid.
     */

    if (!token) {

      return true;

    }


    /*
     * JWT normally:
     *
     * header.payload.signature
     */

    const tokenParts =
      token.split(".");


    if (tokenParts.length !== 3) {

      return true;

    }


    /*
     * Decode JWT payload.
     */

    const payload =
      JSON.parse(
        atob(
          tokenParts[1]
        )
      );


    /*
     * exp field illa na
     * invalid token.
     */

    if (!payload.exp) {

      return true;

    }


    /*
     * Current time in seconds.
     */

    const currentTime =
      Date.now() / 1000;


    /*
     * Token expiry compare.
     */

    return (
      payload.exp <= currentTime
    );


  } catch (error) {

    console.error(
      "TOKEN EXPIRY CHECK ERROR:",
      error
    );


    return true;

  }

};



/* ========================================
   START PAGE

   APP OPEN FLOW:

   CASE 1:
   First time app open
   → Register Page

   CASE 2:
   Already registered
   but login data illa
   → Login Page

   CASE 3:
   Token expired
   → Login Page

   CASE 4:
   Token valid
   → Home Dashboard
======================================== */

function StartPage() {

  const [checking, setChecking] =
    useState(true);


  const [startRoute, setStartRoute] =
    useState(null);



  /* =====================
     CHECK APP START
  ===================== */

  useEffect(() => {

    checkAppStart();

  }, []);



  /* =====================
     APP START VALIDATION
  ===================== */

const checkAppStart = async () => {

    const token =
      localStorage.getItem(
        "token"
      );


    const userCode =
      localStorage.getItem(
        "userCode"
      );


    const hasRegistered =
      localStorage.getItem(
        "hasRegistered"
      );


    console.log(
      "APP START TOKEN:",
      token
    );


    console.log(
      "APP START USER CODE:",
      userCode
    );


    console.log(
      "APP START REGISTER STATUS:",
      hasRegistered
    );



    /* =====================
       CASE 1

       FIRST TIME USER
       → REGISTER PAGE
    ===================== */

    if (
      hasRegistered !== "true"
    ) {

      console.log(
        "FIRST TIME USER → REGISTER"
      );


      setStartRoute(
        "REGISTER"
      );


      setChecking(false);


      return;

    }



    /* =====================
       CASE 2

       REGISTERED USER
       BUT LOGIN DATA MISSING
       → LOGIN PAGE
    ===================== */

    if (
      !token ||
      !userCode
    ) {

      console.log(
        "LOGIN DATA MISSING → LOGIN"
      );


      clearLoginSession();


      setStartRoute(
        "LOGIN"
      );


      setChecking(false);


      return;

    }



    /* =====================
       CASE 3

       TOKEN EXPIRED
       → LOGIN PAGE
    ===================== */

    if (
      isTokenExpired(token)
    ) {

      console.log(
        "TOKEN EXPIRED → LOGIN"
      );


      clearLoginSession();


      setStartRoute(
        "LOGIN"
      );


      setChecking(false);


      return;

    
  }

   /* =====================
   CASE 4

   TOKEN VALID
   → VALIDATE SESSION
===================== */

try {

    const response = await apiClient.post(
        "/users/validatesession",
        {
            userCode: userCode,
        }
    );

    console.log("VALIDATE SESSION RESPONSE:", response.data);

    if (response.data.statusCode === 0) {

        console.log("SESSION VALID");

        setStartRoute("HOME");

    } else {

        console.log("SESSION INVALID");

        clearLoginSession();

        setStartRoute("LOGIN");

    }

} catch (error) {

    console.error("SESSION ERROR:", error);

    clearLoginSession();

    setStartRoute("LOGIN");

} finally {

    setChecking(false);

}

};
  /* =====================
     LOADING SCREEN
  ===================== */

  if (checking) {

    return (

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "18px",
        }}
      >

        Loading...

      </div>

    );

  }



  /* =====================
     REGISTER REDIRECT
  ===================== */

  if (
    startRoute === "REGISTER"
  ) {

    return (

      <Navigate
        to="/register"
        replace
      />

    );

  }



  /* =====================
     LOGIN REDIRECT
  ===================== */

  if (
    startRoute === "LOGIN"
  ) {

    return (

      <Navigate
        to="/login"
        replace
      />

    );

  }



  /* =====================
     HOME REDIRECT
  ===================== */

  return (

    <Navigate
      to="/home"
      replace
    />

  );

}



/* ========================================
   PROTECTED ROUTE

   Protected pages-ku access control.

   Token illa:
   → Login / Register

   Token expired:
   → Login

   Token valid:
   → Requested Page
======================================== */

function ProtectedRoute({
  children,
}) {

  const token =
    localStorage.getItem(
      "token"
    );


  const hasRegistered =
    localStorage.getItem(
      "hasRegistered"
    );



  /* =====================
     TOKEN NOT AVAILABLE
  ===================== */

  if (!token) {

    return (

      <Navigate

        to={

          hasRegistered === "true"

            ? "/login"

            : "/register"

        }

        replace

      />

    );

  }



  /* =====================
     TOKEN EXPIRED
  ===================== */

  if (
    isTokenExpired(token)
  ) {

    clearLoginSession();


    return (

      <Navigate
        to="/login"
        replace
      />

    );

  }



  /* =====================
     TOKEN VALID
  ===================== */

  return children;

}



/* ========================================
   MAIN APPLICATION
======================================== */

function App() {

  return (

    <BrowserRouter>

      <Routes>



        {/* =====================
            START PAGE
        ===================== */}

        <Route
          path="/"
          element={
            <StartPage />
          }
        />



        {/* =====================
            REGISTER PAGE
        ===================== */}

        <Route
          path="/register"
          element={
            <Register />
          }
        />



        {/* =====================
            LOGIN PAGE
        ===================== */}

        <Route
          path="/login"
          element={
            <Login />
          }
        />



        {/* =====================
            HOME DASHBOARD
        ===================== */}

        <Route
          path="/home"
          element={

            <ProtectedRoute>

              <Home />

            </ProtectedRoute>

          }
        />



        {/* ========================================
            ORDER MODULE
        ======================================== */}



        {/* =====================
            NEW ORDER
        ===================== */}

        <Route
          path="/orders/new"
          element={

            <ProtectedRoute>

              <NewOrder />

            </ProtectedRoute>

          }
        />



        {/* =====================
            ORDER HISTORY
        ===================== */}

        <Route
          path="/orders/history"
          element={

            <ProtectedRoute>

              <OrderHistory />

            </ProtectedRoute>

          }
        />



        {/* =====================
            MY DELIVERIES
        ===================== */}

        <Route
          path="/orders/my-deliveries"
          element={

            <ProtectedRoute>

              <MyDeliveries />

            </ProtectedRoute>

          }
        />



        {/* ========================================
            WAREHOUSE MODULE
        ======================================== */}



        {/* =====================
            PACKING LIST

            Pending orders show pannum.
            Warehouse staff print eduthu
            products pack panna use pannuvanga.
        ===================== */}

        <Route
          path="/warehouse/packing-list"
          element={

            <ProtectedRoute>

              <PackingList />

            </ProtectedRoute>

          }
        />



        {/* =====================
            WAREHOUSE ORDERS

            Packing mudinja order-ku
            rate fill panni confirm pannuvanga.
        ===================== */}

        <Route
          path="/warehouse/orders"
          element={

            <ProtectedRoute>

              <WarehouseOrders />

            </ProtectedRoute>

          }
        />



        {/* =====================
            CONFIRMED ORDERS

            Confirm panna orders list.
            Delivery action inga nadakkum.
        ===================== */}

        <Route
          path="/warehouse/confirmed-orders"
          element={

            <ProtectedRoute>

              <ConfirmedOrders />

            </ProtectedRoute>

          }
        />



        {/* =====================
            DELIVERY HISTORY

            All delivered warehouse
            orders list show pannum.
        ===================== */}

        <Route
          path="/warehouse/delivered-orders"
          element={

            <ProtectedRoute>

              <DeliveredOrders />

            </ProtectedRoute>

          }
        />



        {/* ========================================
            PRODUCT MODULE
        ======================================== */}



        {/* =====================
            ADD PRODUCT
        ===================== */}

        <Route
          path="/products/add"
          element={

            <ProtectedRoute>

              <AddProduct />

            </ProtectedRoute>

          }
        />



        {/* =====================
            PRODUCT LIST
        ===================== */}

        <Route
          path="/products/list"
          element={

            <ProtectedRoute>

              <ProductList />

            </ProtectedRoute>

          }
        />



        {/* ========================================
            REPORT MODULE
        ======================================== */}



        {/* =====================
            DAILY SALES REPORT
        ===================== */}

        <Route
          path="/reports/daily"
          element={

            <ProtectedRoute>

              <DailySales />

            </ProtectedRoute>

          }
        />



        {/* =====================
            MONTHLY SALES REPORT
        ===================== */}

        <Route
          path="/reports/monthly"
          element={

            <ProtectedRoute>

              <MonthlySales />

            </ProtectedRoute>

          }
        />



        {/* ========================================
            ACCOUNT MODULE
        ======================================== */}



        {/* =====================
            USER PROFILE
        ===================== */}

       <Route
  path="/profile"
  element={<Profile />}
/>



        {/* =====================
            INVALID URL

            Unknown URL open panna
            Start Page-ku redirect pannum.
        ===================== */}

        <Route
          path="*"
          element={

            <Navigate
              to="/"
              replace
            />

          }
        />



      </Routes>

    </BrowserRouter>

  );

}

export default App;