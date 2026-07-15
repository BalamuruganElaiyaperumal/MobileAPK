import React, {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  FaArrowLeft,
  FaPrint,
} from "react-icons/fa";

import apiClient from "../../api/client";

import "./PackingList.css";


function PackingList() {

  const navigate = useNavigate();


  /* =========================
     STATE
  ========================= */

  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("");

  const [printOrderId, setPrintOrderId] =
    useState(null);


  /* =========================
     PAGE LOAD
  ========================= */

  useEffect(() => {

    loadPackingOrders();

  }, []);


  /* =========================
     SHOW MESSAGE
  ========================= */

  const showMessage = (
    text,
    type = "error"
  ) => {

    setMessage(text);

    setMessageType(type);


    setTimeout(() => {

      setMessage("");

      setMessageType("");

    }, 3000);

  };


  /* =========================
     LOAD PENDING ORDERS
  ========================= */

  const loadPackingOrders = async () => {

    try {

      setLoading(true);


      const response =
        await apiClient.post(

          "/orders/warehouse/list",

          {}

        );


      console.log(
        "PACKING LIST RESPONSE:",
        response.data
      );


      if (
        response.data?.statusCode === 1
      ) {

        setOrders([]);


        showMessage(

          response.data?.errorDescription ||

          response.data?.message ||

          "Unable to load packing orders",

          "error"

        );


        return;

      }


      const data =
        response.data?.responseContent || [];


      const pendingOrders =
        Array.isArray(data)

          ? data.filter(

              (order) =>

                String(
                  order.status || ""
                ).toUpperCase() ===
                "PENDING"

            )

          : [];


      setOrders(pendingOrders);


    } catch (error) {

      console.error(
        "PACKING LIST ERROR:",
        error
      );


      setOrders([]);


      showMessage(

        error.response?.data
          ?.errorDescription ||

        error.response?.data
          ?.message ||

        "Unable to load packing orders",

        "error"

      );


    } finally {

      setLoading(false);

    }

  };


  /* =========================
     PRINT ALL ORDERS
  ========================= */

  const handlePrintAll = () => {

    setPrintOrderId(null);


    setTimeout(() => {

      window.print();

    }, 100);

  };


  /* =========================
     PRINT SINGLE ORDER
  ========================= */

  const handlePrintOrder = (
    orderId
  ) => {

    setPrintOrderId(orderId);


    setTimeout(() => {

      window.print();


      setTimeout(() => {

        setPrintOrderId(null);

      }, 500);


    }, 100);

  };


  /* =========================
     FORMAT DATE
  ========================= */

  const formatDate = (date) => {

    if (!date) {

      return "-";

    }


    try {

      return new Date(
        date
      ).toLocaleString();

    } catch {

      return date;

    }

  };


  /* =========================
     UI
  ========================= */

  return (

    <div className="packing-page">


      {/* =====================
          HEADER
      ===================== */}

      <div className="packing-header">


        <div className="packing-title-area">


          {/* BACK BUTTON */}

          <button

            type="button"

            className="packing-back-button"

            onClick={() =>
              navigate("/home")
            }

            title="Back to Dashboard"

          >

            <FaArrowLeft />

          </button>


          <div>

            <h2>
              Packing List
            </h2>


            <p>
              Print pending orders and pack products
            </p>

          </div>


        </div>


        {/* HEADER ACTIONS */}

        <div className="packing-header-actions">


          <button

            type="button"

            className="packing-refresh-button"

            onClick={loadPackingOrders}

            disabled={loading}

          >

            {loading
              ? "Loading..."
              : "Refresh"}

          </button>


          <button

            type="button"

            className="packing-print-all-button"

            onClick={handlePrintAll}

            disabled={
              loading ||
              orders.length === 0
            }

          >

            <FaPrint />

            <span>
              Print All
            </span>

          </button>


        </div>


      </div>


      {/* =====================
          MESSAGE
      ===================== */}

      {message && (

        <div
          className={
            `packing-message ${messageType}`
          }
        >

          <span>

            {message}

          </span>


          <button

            type="button"

            onClick={() => {

              setMessage("");

              setMessageType("");

            }}

          >

            ×

          </button>


        </div>

      )}


      {/* =====================
          LOADING
      ===================== */}

      {loading &&
      orders.length === 0 ? (


        <div className="packing-empty">

          Loading packing orders...

        </div>


      ) : orders.length === 0 ? (


        /* =====================
           EMPTY
        ===================== */

        <div className="packing-empty">

          No pending orders found

        </div>


      ) : (


        /* =====================
           ORDER LIST
        ===================== */

        <div className="packing-list">


          {orders.map((order) => {


            const items =
              Array.isArray(
                order.orderItems
              )

                ? order.orderItems

                : [];


            return (

              <div

                key={order.id}

                className={
                  `packing-card ${
                    printOrderId !== null &&
                    printOrderId !== order.id

                      ? "packing-hide-print"

                      : ""
                  }`
                }

                data-order-id={order.id}

              >


                {/* =====================
                    ORDER HEADER
                ===================== */}

                <div className="packing-order-header">


                  <div className="packing-order-info">


                    {/* ORDER NUMBER */}

                    <div>

                      <span className="packing-label">

                        Order No

                      </span>


                      <strong>

                        {order.orderNo || "-"}

                      </strong>

                    </div>


                    {/* SHOP NAME */}

                    <div>

                      <span className="packing-label">

                        Shop Name

                      </span>


                      <strong>

                        {
                          order.businessName ||

                          order.userCode ||

                          "-"
                        }

                      </strong>

                    </div>


                    {/* ORDER DATE */}

                    <div>

                      <span className="packing-label">

                        Order Date

                      </span>


                      <strong>

                        {formatDate(
                          order.orderDate
                        )}

                      </strong>

                    </div>


                  </div>


                  {/* ORDER ACTIONS */}

                  <div className="packing-order-actions">


                    <span className="packing-status">

                      {order.status || "PENDING"}

                    </span>


                    <button

                      type="button"

                      className="packing-single-print"

                      onClick={() =>
                        handlePrintOrder(
                          order.id
                        )
                      }

                    >

                      <FaPrint />

                      <span>
                        Print
                      </span>

                    </button>


                  </div>


                </div>


                {/* =====================
                    PRODUCT TABLE
                ===================== */}

                <div className="packing-table-wrapper">


                  <table className="packing-table">


                    <thead>

                      <tr>

                        <th>
                          S.No
                        </th>


                        <th>
                          Product Name
                        </th>


                        <th>
                          Unit
                        </th>


                        <th className="packing-center">
                          Qty
                        </th>


                        <th className="packing-center">
                          Packed
                        </th>

                      </tr>

                    </thead>


                    <tbody>


                      {items.length === 0 ? (


                        <tr>

                          <td

                            colSpan="5"

                            className="packing-no-items"

                          >

                            No products found for this order

                          </td>

                        </tr>


                      ) : (


                        items.map(
                          (item, index) => (


                            <tr

                              key={
                                item.id ||

                                `${order.id}-${index}`
                              }

                            >


                              {/* SERIAL NUMBER */}

                              <td>

                                {index + 1}

                              </td>


                              {/* PRODUCT */}

                              <td className="packing-product">

                                {
                                  item.productName ||

                                  item.productCode ||

                                  "-"
                                }

                              </td>


                              {/* UNIT */}

                              <td>

                                {
                                  item.unitName ||

                                  item.unitCode ||

                                  "-"
                                }

                              </td>


                              {/* QUANTITY */}

                              <td className="packing-center">

                                {
                                  item.quantity != null

                                    ? Number(
                                        item.quantity
                                      )

                                    : "-"
                                }

                              </td>


                              {/* PACKED CHECKBOX */}

                              <td className="packing-center">

                                <span className="packing-checkbox">

                                </span>

                              </td>


                            </tr>


                          )
                        )


                      )}


                    </tbody>


                  </table>


                </div>


                {/* =====================
                    SIGNATURE AREA
                ===================== */}

                <div className="packing-signature-area">


                  <div>

                    <span>
                      Packed By
                    </span>


                    <div className="signature-line">

                    </div>

                  </div>


                  <div>

                    <span>
                      Checked By
                    </span>


                    <div className="signature-line">

                    </div>

                  </div>


                </div>


              </div>

            );

          })}


        </div>

      )}


    </div>

  );

}


export default PackingList;