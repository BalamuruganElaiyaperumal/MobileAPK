import React, {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  FaArrowLeft,
} from "react-icons/fa";

import apiClient from "../../api/client";

import "./ConfirmedOrders.css";


function ConfirmedOrders() {

  const navigate = useNavigate();


  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("");


  useEffect(() => {

    loadConfirmedOrders();

  }, []);



  /*
   * SHOW MESSAGE
   */

  const showMessage = (
    text,
    type = "success"
  ) => {

    setMessage(text);

    setMessageType(type);


    setTimeout(() => {

      setMessage("");

      setMessageType("");

    }, 3000);

  };



  /*
   * LOAD CONFIRMED ORDERS
   */

  const loadConfirmedOrders =
    async () => {

      try {

        setLoading(true);


        const response =
          await apiClient.post(

            "/orders/warehouse/list",

            {}

          );


        console.log(
          "WAREHOUSE RESPONSE:",
          response.data
        );


        if (
          response.data?.statusCode === 1
        ) {

          showMessage(

            response.data
              ?.errorDescription ||

              "Unable to load confirmed orders",

            "error"

          );


          setOrders([]);

          return;

        }


        const allOrders =

          response.data
            ?.responseContent || [];


        /*
         * CONFIRMED ORDERS ONLY
         */

        const confirmedOrders =
          allOrders.filter(

            (order) =>
              order.status ===
              "CONFIRMED"

          );


        setOrders(
          confirmedOrders
        );


      } catch (error) {

        console.error(
          "CONFIRMED ORDER ERROR:",
          error
        );


        showMessage(

          error.response?.data
            ?.errorDescription ||

            "Unable to load confirmed orders",

          "error"

        );


      } finally {

        setLoading(false);

      }

    };



  /*
   * DELIVER ORDER
   */

  const deliverOrder =
    async (orderId) => {

      try {

        const response =
          await apiClient.post(

            "/orders/deliver",

            {
              id: orderId,
            }

          );


        console.log(
          "DELIVER RESPONSE:",
          response.data
        );


        if (
          response.data?.statusCode === 1
        ) {

          showMessage(

            response.data
              ?.errorDescription ||

              "Unable to deliver order",

            "error"

          );


          return;

        }


        showMessage(

          "Order delivered successfully",

          "success"

        );


        /*
         * DELIVERED ORDER REMOVE
         * FROM CONFIRMED LIST
         */

        await loadConfirmedOrders();


      } catch (error) {

        console.error(
          "DELIVER ERROR:",
          error
        );


        showMessage(

          error.response?.data
            ?.errorDescription ||

            "Unable to deliver order",

          "error"

        );

      }

    };



  /*
   * FORMAT DATE
   */

  const formatDate = (date) => {

    if (!date) {

      return "-";

    }


    return new Date(
      date
    ).toLocaleString();

  };



  return (

    <div className="confirmed-page">


      {/* =====================
          HEADER
      ===================== */}

      <div className="confirmed-header">


        {/* LEFT SIDE */}

        <div className="confirmed-title-section">


          {/* BACK BUTTON */}

          <button

            type="button"

            className="confirmed-back-button"

            onClick={() =>
              navigate(-1)
            }

            aria-label="Go back"

          >

            <FaArrowLeft />

          </button>



          {/* TITLE */}

          <div>

            <h2>
              Confirmed Orders
            </h2>


            <p>
              View confirmed shop orders
              and complete delivery
            </p>

          </div>


        </div>



        {/* REFRESH BUTTON */}

        <button

          type="button"

          className="refresh-button"

          onClick={
            loadConfirmedOrders
          }

          disabled={loading}

        >

          {loading
            ? "Loading..."
            : "Refresh"}

        </button>


      </div>



      {/* =====================
          MESSAGE
      ===================== */}

      {
        message && (

          <div
            className={
              `confirmed-message ${messageType}`
            }
          >

            {message}

          </div>

        )
      }



      {/* =====================
          CONTENT
      ===================== */}

      {
        loading &&
        orders.length === 0 ? (

          <div className="confirmed-empty">

            Loading confirmed orders...

          </div>

        ) : orders.length === 0 ? (

          <div className="confirmed-empty">

            No confirmed orders found

          </div>

        ) : (

          <div className="confirmed-list">


            {
              orders.map(
                (order) => (


                  <div

                    className="confirmed-order-card"

                    key={order.id}

                  >


                    {/* =====================
                        ORDER HEADER
                    ===================== */}

                    <div className="order-header">


                      <div className="header-info">


                        {/* ORDER NUMBER */}

                        <div>

                          <span className="header-label">

                            Order No

                          </span>


                          <strong>

                            {order.orderNo || "-"}

                          </strong>

                        </div>



                        {/* SHOP NAME */}

                        <div>

                          <span className="header-label">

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

                          <span className="header-label">

                            Order Date

                          </span>


                          <strong>

                            {
                              formatDate(
                                order.orderDate
                              )
                            }

                          </strong>

                        </div>


                      </div>



                      {/* STATUS */}

                      <span className="confirmed-status">

                        {order.status || "-"}

                      </span>


                    </div>



                    {/* =====================
                        PRODUCTS TABLE
                    ===================== */}

                    <div className="table-wrapper">


                      <table className="confirmed-table">


                        <thead>

                          <tr>

                            <th>
                              S.No
                            </th>


                            <th>
                              Product Name
                            </th>


                            <th>
                              Quantity
                            </th>


                            <th>
                              Unit
                            </th>


                            <th>
                              Unit Price
                            </th>


                            <th>
                              Total Price
                            </th>

                          </tr>

                        </thead>



                        <tbody>


                          {
                            Array.isArray(
                              order.orderItems
                            ) &&
                            order.orderItems.length > 0 ? (


                              order.orderItems.map(
                                (item, index) => (


                                  <tr key={item.id}>


                                    {/* SERIAL NUMBER */}

                                    <td>

                                      {index + 1}

                                    </td>



                                    {/* PRODUCT */}

                                    <td className="product-cell">

                                      {
                                        item.productName ||
                                        item.productCode ||
                                        "-"
                                      }

                                    </td>



                                    {/* QUANTITY */}

                                    <td>

                                      {
                                        item.quantity != null
                                          ? Number(
                                              item.quantity
                                            )
                                          : "-"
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



                                    {/* UNIT PRICE */}

                                    <td>

                                      ₹
                                      {
                                        Number(
                                          item.unitPrice ||
                                          0
                                        ).toFixed(2)
                                      }

                                    </td>



                                    {/* TOTAL PRICE */}

                                    <td className="price-total">

                                      ₹
                                      {
                                        Number(
                                          item.totalPrice ||
                                          0
                                        ).toFixed(2)
                                      }

                                    </td>


                                  </tr>


                                )
                              )


                            ) : (


                              <tr>

                                <td
                                  colSpan="6"
                                  style={{
                                    textAlign: "center",
                                    color: "#64748b",
                                  }}
                                >

                                  No products found

                                </td>

                              </tr>


                            )
                          }


                        </tbody>


                      </table>


                    </div>



                    {/* =====================
                        ORDER FOOTER
                    ===================== */}

                    <div className="order-footer">


                      {/* GRAND TOTAL */}

                      <div className="grand-total">

                        <span>

                          Total Amount

                        </span>


                        <strong>

                          ₹
                          {
                            Number(
                              order.totalPrice ||
                              0
                            ).toFixed(2)
                          }

                        </strong>

                      </div>



                      {/* DELIVER BUTTON */}

                      <button

                        type="button"

                        className="deliver-button"

                        onClick={() =>
                          deliverOrder(
                            order.id
                          )
                        }

                      >

                        Mark as Delivered

                      </button>


                    </div>


                  </div>


                )
              )
            }


          </div>

        )
      }


    </div>

  );

}


export default ConfirmedOrders;