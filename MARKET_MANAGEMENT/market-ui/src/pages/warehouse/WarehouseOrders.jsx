import React, {
  useEffect,
  useState,
} from "react";


import {
  useNavigate,
} from "react-router-dom";

import apiClient from "../../api/client";

import {
  FaArrowLeft,
} from "react-icons/fa";

import "./WarehouseOrders.css";


function WarehouseOrders() {

  const navigate = useNavigate();


  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [openOrderId, setOpenOrderId] =
    useState(null);

  const [prices, setPrices] =
    useState({});

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("");



  /*
   * LOAD ORDERS ON PAGE OPEN
   */

  useEffect(() => {

    loadOrders();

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
   * LOAD WAREHOUSE ORDERS
   */

  const loadOrders =
    async () => {

      try {

        setLoading(true);


        const response =
          await apiClient.post(

            "/orders/warehouse/list",

            {}

          );


        console.log(
          "WAREHOUSE ORDER RESPONSE:",
          response.data
        );


        /*
         * BACKEND ERROR
         */

        if (
          response.data?.statusCode === 1
        ) {

          setOrders([]);


          showMessage(

            response.data
              ?.errorDescription ||

            response.data
              ?.message ||

            "Unable to load warehouse orders",

            "error"

          );


          return;

        }


        const data =
          response.data
            ?.responseContent || [];


        setOrders(

          Array.isArray(data)
            ? data
            : []

        );


      } catch (error) {

        console.error(
          "WAREHOUSE LIST ERROR:",
          error
        );


        setOrders([]);


        showMessage(

          error.response?.data
            ?.errorDescription ||

          error.response?.data
            ?.message ||

          "Unable to load warehouse orders",

          "error"

        );


      } finally {

        setLoading(false);

      }

    };



  /*
   * OPEN / CLOSE ORDER
   */

  const handleOpenOrder =
    (order) => {


      /*
       * CLOSE CURRENT ORDER
       */

      if (
        openOrderId === order.id
      ) {

        setOpenOrderId(null);

        return;

      }


      /*
       * OPEN SELECTED ORDER
       */

      setOpenOrderId(order.id);


      /*
       * LOAD EXISTING PRICES
       */

      const initialPrices = {
        ...prices,
      };


      order.orderItems?.forEach(
        (item) => {


          if (
            initialPrices[item.id] ===
            undefined
          ) {

            initialPrices[item.id] =

              Number(item.unitPrice) > 0

                ? item.unitPrice

                : "";

          }

        }
      );


      setPrices(initialPrices);

    };



  /*
   * PRICE INPUT CHANGE
   */

  const handlePriceChange = (
    itemId,
    value
  ) => {

    setPrices(
      (previous) => ({

        ...previous,

        [itemId]: value,

      })
    );

  };



  /*
   * CALCULATE ITEM TOTAL
   */

  const calculateItemTotal =
    (item) => {


      const price =
        Number(
          prices[item.id]
        ) || 0;


      const quantity =
        Number(
          item.quantity
        ) || 0;


      return quantity * price;

    };



  /*
   * CALCULATE ORDER TOTAL
   */

  const calculateOrderTotal =
    (order) => {


      return (

        order.orderItems?.reduce(

          (total, item) =>

            total +
            calculateItemTotal(item),

          0

        ) || 0

      );

    };



  /*
   * CONFIRM ORDER
   */

  const confirmOrder =
    async (order) => {


      /*
       * CHECK ITEMS
       */

      const items =
        Array.isArray(
          order.orderItems
        )
          ? order.orderItems
          : [];


      if (items.length === 0) {

        showMessage(

          "No products found in this order",

          "error"

        );

        return;

      }


      /*
       * CHECK ALL PRICES
       */

      const invalidPrice =
        items.some(
          (item) =>

            !prices[item.id] ||

            Number(
              prices[item.id]
            ) <= 0

        );


      if (invalidPrice) {

        showMessage(

          "Please enter rate for all products",

          "error"

        );


        return;

      }


      /*
       * CREATE PAYLOAD
       */

      const payload = {

        id: order.id,


        orderItems:
          items.map(
            (item) => ({

              id: item.id,

              unitPrice:
                Number(
                  prices[item.id]
                ),

            })
          ),

      };


      console.log(
        "CONFIRM PAYLOAD:",
        payload
      );


      try {

        const response =
          await apiClient.post(

            "/orders/confirm",

            payload

          );


        console.log(
          "CONFIRM RESPONSE:",
          response.data
        );


        if (
          response.data?.statusCode === 0
        ) {

          setOpenOrderId(null);


          showMessage(

            "Order confirmed successfully",

            "success"

          );


          await loadOrders();


        } else {

          showMessage(

            response.data
              ?.errorDescription ||

            response.data
              ?.message ||

            "Unable to confirm order",

            "error"

          );

        }


      } catch (error) {

        console.error(
          "CONFIRM ORDER ERROR:",
          error
        );


        showMessage(

          error.response?.data
            ?.errorDescription ||

          error.response?.data
            ?.message ||

          "Unable to confirm order",

          "error"

        );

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
          response.data?.statusCode === 0
        ) {

          setOpenOrderId(null);


          showMessage(

            "Order delivered successfully",

            "success"

          );


          await loadOrders();


        } else {

          showMessage(

            response.data
              ?.errorDescription ||

            response.data
              ?.message ||

            "Unable to deliver order",

            "error"

          );

        }


      } catch (error) {

        console.error(
          "DELIVER ORDER ERROR:",
          error
        );


        showMessage(

          error.response?.data
            ?.errorDescription ||

          error.response?.data
            ?.message ||

          "Unable to deliver order",

          "error"

        );

      }

    };



  return (

    <div className="warehouse-page">


      {/* =====================
          HEADER
      ===================== */}

      <div className="warehouse-header">


        {/* LEFT SECTION */}

        <div className="warehouse-title-section">


          {/* BACK BUTTON */}

          <button

            type="button"

            className="warehouse-back-button"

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
              Warehouse Orders
            </h2>


            <p>
              Manage shop orders and prices
            </p>

          </div>


        </div>



        {/* REFRESH */}

        <button

          type="button"

          className="refresh-button"

          onClick={loadOrders}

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

              messageType === "success"

                ? "message-box success-message"

                : "message-box error-message"

            }

          >


            <span>

              {message}

            </span>


            <button

              type="button"

              className="message-close"

              onClick={() =>
                setMessage("")
              }

              aria-label="Close message"

            >

              ×

            </button>


          </div>

        )
      }



      {/* =====================
          LOADING
      ===================== */}

      {
        loading &&
        orders.length === 0 ? (


          <div className="warehouse-loading">

            Loading orders...

          </div>


        ) : orders.length === 0 ? (


          <div className="empty-orders">

            No active orders found

          </div>


        ) : (


          /* =====================
             ORDER LIST
          ===================== */

          <div className="order-list">


            {
              orders.map(
                (order) => (


                  <div

                    className="warehouse-order-card"

                    key={order.id}

                  >


                    {/* =====================
                        ORDER SUMMARY
                    ===================== */}

                    <div

                      className="order-summary"

                      onClick={() =>
                        handleOpenOrder(order)
                      }

                    >


                      <div>


                        <div className="order-number">

                          {order.orderNo || "-"}

                        </div>


                        <div className="shop-code">

                          Shop:{" "}

                          {
                            order.businessName ||
                            order.userCode ||
                            "-"
                          }

                        </div>


                      </div>



                      <div className="summary-right">


                        {/* STATUS */}

                        <span

                          className={

                            order.status ===
                            "PENDING"

                              ? "status pending"

                              : "status confirmed"

                          }

                        >

                          {order.status || "-"}

                        </span>



                        {/* ARROW */}

                        <span className="arrow">

                          {
                            openOrderId ===
                            order.id

                              ? "▲"

                              : "▼"
                          }

                        </span>


                      </div>


                    </div>



                    {/* =====================
                        ORDER DETAILS
                    ===================== */}

                    {
                      openOrderId ===
                        order.id && (


                        <div className="order-details">


                          {/* ITEMS HEADER */}

                          <div className="items-header">

                            <span>
                              Product
                            </span>


                            <span>
                              Qty
                            </span>


                            <span>
                              Rate
                            </span>


                            <span>
                              Total
                            </span>

                          </div>



                          {/* ITEMS */}

                          {
                            Array.isArray(
                              order.orderItems
                            ) &&
                            order.orderItems.length > 0 ? (


                              order.orderItems.map(
                                (item) => (


                                  <div

                                    className="item-row"

                                    key={item.id}

                                  >


                                    {/* PRODUCT */}

                                    <div className="product-info">


                                      <strong>

                                        {
                                          item.productName ||
                                          item.productCode ||
                                          "-"
                                        }

                                      </strong>


                                      <small>

                                        {
                                          item.unitName ||
                                          item.unitCode ||
                                          "-"
                                        }

                                      </small>


                                    </div>



                                    {/* QUANTITY */}

                                    <div className="quantity">

                                      {
                                        item.quantity != null

                                          ? Number(
                                              item.quantity
                                            )

                                          : "-"
                                      }

                                    </div>



                                    {/* RATE */}

                                    <div>


                                      {
                                        order.status ===
                                        "PENDING" ? (


                                          <input

                                            className="price-input"

                                            type="number"

                                            min="0"

                                            step="0.01"

                                            placeholder="Rate"

                                            value={
                                              prices[item.id] ??
                                              ""
                                            }

                                            onChange={(e) =>
                                              handlePriceChange(

                                                item.id,

                                                e.target.value

                                              )
                                            }

                                          />


                                        ) : (


                                          <span className="confirmed-rate">

                                            ₹
                                            {
                                              Number(
                                                item.unitPrice ||
                                                0
                                              ).toFixed(2)
                                            }

                                          </span>


                                        )
                                      }


                                    </div>



                                    {/* ITEM TOTAL */}

                                    <div className="item-total">

                                      ₹
                                      {
                                        order.status ===
                                        "PENDING"

                                          ? calculateItemTotal(
                                              item
                                            ).toFixed(2)

                                          : Number(
                                              item.totalPrice ||
                                              0
                                            ).toFixed(2)
                                      }

                                    </div>


                                  </div>


                                )
                              )


                            ) : (


                              <div
                                style={{
                                  padding: "20px 0",
                                  textAlign: "center",
                                  color: "#777",
                                }}
                              >

                                No products found

                              </div>


                            )
                          }



                          {/* =====================
                              SHOP TOTAL
                          ===================== */}

                          <div className="order-total">


                            <span>

                              Shop Total

                            </span>


                            <strong>

                              ₹
                              {
                                order.status ===
                                "PENDING"

                                  ? calculateOrderTotal(
                                      order
                                    ).toFixed(2)

                                  : Number(
                                      order.totalPrice ||
                                      0
                                    ).toFixed(2)
                              }

                            </strong>


                          </div>



                          {/* =====================
                              ACTION BUTTONS
                          ===================== */}

                          <div className="order-actions">


                            {/* CONFIRM */}

                            {
                              order.status ===
                                "PENDING" && (


                                <button

                                  type="button"

                                  className="confirm-button"

                                  onClick={() =>
                                    confirmOrder(order)
                                  }

                                >

                                  Confirm Order

                                </button>


                              )
                            }



                            {/* DELIVER */}

                            {
                              order.status ===
                                "CONFIRMED" && (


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


                              )
                            }


                          </div>


                        </div>


                      )
                    }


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


export default WarehouseOrders;