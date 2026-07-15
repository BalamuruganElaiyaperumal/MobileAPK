import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import { FaArrowLeft } from "react-icons/fa";

import apiClient from "../../api/client";

import "./MyDeliveries.css";


function MyDeliveries() {

  const navigate = useNavigate();


  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("");


  useEffect(() => {

    loadMyDeliveries();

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
   * LOAD MY DELIVERIES
   */

  const loadMyDeliveries = async () => {

    const userCode =
      localStorage.getItem("userCode");


    if (!userCode) {

      showMessage(
        "User code not found. Please login again.",
        "error"
      );

      return;

    }


    try {

      setLoading(true);


      const response =
        await apiClient.post(

          "/orders/shop/deliveredlist",

          {
            userCode: userCode,
          }

        );


      console.log(
        "MY DELIVERIES RESPONSE:",
        response.data
      );


      if (
        response.data?.statusCode === 1
      ) {

        showMessage(

          response.data?.errorDescription ||
          "Unable to load deliveries",

          "error"

        );


        setOrders([]);

        return;

      }


      const data =
        response.data?.responseContent || [];


      setOrders(
        Array.isArray(data)
          ? data
          : []
      );


    } catch (error) {

      console.error(
        "MY DELIVERIES ERROR:",
        error
      );


      showMessage(

        error.response?.data
          ?.errorDescription ||
        "Unable to load deliveries",

        "error"

      );


    } finally {

      setLoading(false);

    }

  };



  /*
   * SEARCH ONLY BY:
   *
   * 1. ORDER NUMBER
   * 2. HOTEL NAME
   */

  const filteredOrders = useMemo(() => {

    const search =
      searchTerm
        .trim()
        .toLowerCase();


    if (!search) {

      return orders;

    }


    return orders.filter((order) => {

      const orderNo =
        String(
          order.orderNo || ""
        ).toLowerCase();


      const businessName =
        String(
          order.businessName || ""
        ).toLowerCase();


      return (

        orderNo.includes(search) ||

        businessName.includes(search)

      );

    });


  }, [orders, searchTerm]);



  /*
   * CONVERT ORDER ITEMS
   * INTO TABLE ROWS
   */

  const tableRows = useMemo(() => {

    return filteredOrders.flatMap(
      (order) => {


        const items =
          Array.isArray(order.orderItems)
            ? order.orderItems
            : [];


        /*
         * EMPTY ORDER ITEMS
         */

        if (items.length === 0) {

          return [

            {

              rowId:
                `${order.id}-empty`,

              orderNo:
                order.orderNo,

              businessName:
                order.businessName,

              productName:
                "-",

              unitName:
                "-",

              quantity:
                null,

              unitPrice:
                null,

              totalPrice:
                order.totalPrice,

              status:
                order.status,

            },

          ];

        }


        /*
         * ORDER HAS PRODUCTS
         */

        return items.map((item) => ({

          rowId:
            `${order.id}-${item.id}`,

          orderNo:
            order.orderNo,

          businessName:
            order.businessName,

          productName:
            item.productName ||
            item.productCode ||
            "-",

          unitName:
            item.unitName ||
            item.unitCode ||
            "-",

          quantity:
            item.quantity,

          unitPrice:
            item.unitPrice,

          totalPrice:
            item.totalPrice,

          status:
            order.status,

        }));


      }
    );


  }, [filteredOrders]);



  return (

    <div className="my-delivery-page">


      {/* =====================
          HEADER
      ===================== */}

      <div className="my-delivery-header">


        {/* LEFT SIDE */}

        <div className="my-delivery-title-section">


          {/* BACK BUTTON */}

          <button

            type="button"

            className="my-delivery-back-button"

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
              My Deliveries
            </h2>


            <p>
              View your completed order deliveries
            </p>

          </div>


        </div>



        {/* REFRESH BUTTON */}

        <button

          type="button"

          className="my-delivery-refresh"

          onClick={loadMyDeliveries}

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

      {message && (

        <div
          className={
            `my-delivery-message ${messageType}`
          }
        >

          {message}

        </div>

      )}



      {/* =====================
          SEARCH
      ===================== */}

      <div className="my-delivery-toolbar">


        <div className="my-delivery-search-wrapper">


          <span className="my-delivery-search-icon">

            🔍

          </span>


          <input

            type="text"

            className="my-delivery-search-input"

            placeholder="Search by Order Number or Hotel Name"

            value={searchTerm}

            onChange={(e) =>
              setSearchTerm(
                e.target.value
              )
            }

          />


          {searchTerm && (

            <button

              type="button"

              className="my-delivery-clear"

              onClick={() =>
                setSearchTerm("")
              }

            >

              ×

            </button>

          )}


        </div>



        <div className="my-delivery-count">

          {tableRows.length} item(s)

        </div>


      </div>



      {/* =====================
          CONTENT
      ===================== */}

      {loading && orders.length === 0 ? (


        <div className="my-delivery-empty">

          Loading deliveries...

        </div>


      ) : tableRows.length === 0 ? (


        <div className="my-delivery-empty">

          {searchTerm

            ? "No matching deliveries found"

            : "No delivered orders found"}

        </div>


      ) : (


        <div className="my-delivery-table-wrapper">


          <table className="my-delivery-table">


            {/* TABLE HEADER */}

            <thead>

              <tr>


                <th>
                  Order No
                </th>


                <th>
                  Hotel Name
                </th>


                <th>
                  Product Name
                </th>


                <th>
                  Unit
                </th>


                <th className="my-text-center">
                  Qty
                </th>


                <th className="my-text-right">
                  Unit Price
                </th>


                <th className="my-text-right">
                  Total Price
                </th>


                <th className="my-text-center">
                  Status
                </th>


              </tr>

            </thead>



            {/* TABLE BODY */}

            <tbody>


              {tableRows.map((row) => (


                <tr key={row.rowId}>


                  {/* ORDER NUMBER */}

                  <td>

                    <span className="my-order-number">

                      {row.orderNo || "-"}

                    </span>

                  </td>



                  {/* HOTEL NAME */}

                  <td>

                    {row.businessName || "-"}

                  </td>



                  {/* PRODUCT NAME */}

                  <td>

                    <span className="my-product-name">

                      {row.productName || "-"}

                    </span>

                  </td>



                  {/* UNIT */}

                  <td>

                    {row.unitName || "-"}

                  </td>



                  {/* QUANTITY */}

                  <td className="my-text-center">

                    {row.quantity != null

                      ? Number(
                          row.quantity
                        )

                      : "-"}

                  </td>



                  {/* UNIT PRICE */}

                  <td className="my-text-right">

                    {row.unitPrice != null

                      ? `₹${Number(
                          row.unitPrice
                        ).toFixed(2)}`

                      : "-"}

                  </td>



                  {/* TOTAL PRICE */}

                  <td
                    className="
                      my-text-right
                      my-item-total
                    "
                  >

                    {row.totalPrice != null

                      ? `₹${Number(
                          row.totalPrice
                        ).toFixed(2)}`

                      : "-"}

                  </td>



                  {/* STATUS */}

                  <td className="my-text-center">

                    <span className="my-delivery-status">

                      {row.status || "-"}

                    </span>

                  </td>


                </tr>


              ))}


            </tbody>


          </table>


        </div>


      )}


    </div>

  );

}


export default MyDeliveries;