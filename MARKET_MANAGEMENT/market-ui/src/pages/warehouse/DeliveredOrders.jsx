import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import axios from "axios";

import {
  useNavigate,
} from "react-router-dom";

import {
  FaArrowLeft,
} from "react-icons/fa";

import "./DeliveredOrders.css";


const API_URL =
  "http://localhost:8081";


function DeliveredOrders() {

  const navigate = useNavigate();


  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [searchTerm, setSearchTerm] =
    useState("");


  const token =
    localStorage.getItem("token");


  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };


  /*
   * LOAD DATA ON PAGE OPEN
   */

  useEffect(() => {

    loadDeliveredOrders();

  }, []);



  /*
   * LOAD DELIVERED ORDERS
   */

  const loadDeliveredOrders =
    async () => {

      try {

        setLoading(true);


        const response =
          await axios.post(

            `${API_URL}/orders/warehouse/deliveredlist`,

            {},

            {
              headers,
            }

          );


        console.log(
          "DELIVERED ORDER RESPONSE:",
          response.data
        );


        /*
         * BACKEND ERROR RESPONSE
         */

        if (
          response.data?.statusCode === 1
        ) {

          alert(

            response.data
              ?.errorDescription ||

            response.data
              ?.message ||

            "Unable to load delivered orders"

          );


          setOrders([]);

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
          "DELIVERED ORDER ERROR:",
          error
        );


        alert(

          error.response?.data
            ?.errorDescription ||

          "Unable to load delivered orders"

        );


      } finally {

        setLoading(false);

      }

    };



  /*
   * SEARCH
   *
   * ALLOWED:
   * 1. ORDER NUMBER
   * 2. HOTEL NAME
   */

  const filteredOrders =
    useMemo(() => {


      const search =
        searchTerm
          .trim()
          .toLowerCase();


      if (!search) {

        return orders;

      }


      return orders.filter(
        (order) => {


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

        }
      );


    }, [orders, searchTerm]);



  /*
   * CONVERT ORDERS INTO TABLE ROWS
   *
   * IMPORTANT:
   *
   * orderItems empty-a irundhalum
   * order table-la display aagum.
   */

  const tableRows =
    useMemo(() => {


      return filteredOrders.flatMap(
        (order) => {


          const items =
            Array.isArray(
              order.orderItems
            )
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

          return items.map(
            (item) => ({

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

            })
          );


        }
      );


    }, [filteredOrders]);



  return (

    <div className="delivery-page">


      {/* =====================
          HEADER
      ===================== */}

      <div className="delivery-header">


        {/* LEFT SIDE */}

        <div className="delivery-title-section">


          {/* BACK BUTTON */}

          <button

            type="button"

            className="delivery-back-button"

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
              Delivery History
            </h2>


            <p>
              View all completed warehouse
              deliveries
            </p>

          </div>


        </div>



        {/* REFRESH BUTTON */}

        <button

          type="button"

          className="delivery-refresh-button"

          onClick={
            loadDeliveredOrders
          }

          disabled={loading}

        >

          {loading
            ? "Loading..."
            : "Refresh"}

        </button>


      </div>



      {/* =====================
          SEARCH TOOLBAR
      ===================== */}

      <div className="delivery-toolbar">


        <div className="delivery-search-wrapper">


          <span className="delivery-search-icon">

            🔍

          </span>


          <input

            type="text"

            className="delivery-search-input"

            placeholder="Search by Order Number or Hotel Name"

            value={searchTerm}

            onChange={(e) =>
              setSearchTerm(
                e.target.value
              )
            }

          />


          {
            searchTerm && (

              <button

                type="button"

                className="delivery-clear-search"

                onClick={() =>
                  setSearchTerm("")
                }

                aria-label="Clear search"

              >

                ×

              </button>

            )
          }


        </div>



        <div className="delivery-result-count">

          {tableRows.length} item(s)

        </div>


      </div>



      {/* =====================
          CONTENT
      ===================== */}

      {
        loading &&
        orders.length === 0 ? (


          <div className="delivery-loading">

            Loading delivered orders...

          </div>


        ) : tableRows.length === 0 ? (


          <div className="delivery-empty">

            {
              searchTerm

                ? "No matching orders found"

                : "No delivered orders found"
            }

          </div>


        ) : (


          <div className="delivery-table-container">


            <table className="delivery-table">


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


                  <th className="text-center">
                    Qty
                  </th>


                  <th className="text-right">
                    Unit Price
                  </th>


                  <th className="text-right">
                    Total Price
                  </th>


                  <th className="text-center">
                    Status
                  </th>

                </tr>

              </thead>



              {/* TABLE BODY */}

              <tbody>


                {
                  tableRows.map(
                    (row) => (


                      <tr key={row.rowId}>


                        {/* ORDER NUMBER */}

                        <td>

                          <span className="delivery-order-number">

                            {
                              row.orderNo ||
                              "-"
                            }

                          </span>

                        </td>



                        {/* HOTEL NAME */}

                        <td>

                          {
                            row.businessName ||
                            "-"
                          }

                        </td>



                        {/* PRODUCT */}

                        <td>

                          <span className="delivery-product-name">

                            {
                              row.productName ||
                              "-"
                            }

                          </span>

                        </td>



                        {/* UNIT */}

                        <td>

                          {
                            row.unitName ||
                            "-"
                          }

                        </td>



                        {/* QUANTITY */}

                        <td className="text-center">

                          {
                            row.quantity != null

                              ? Number(
                                  row.quantity
                                )

                              : "-"
                          }

                        </td>



                        {/* UNIT PRICE */}

                        <td className="text-right">

                          {
                            row.unitPrice != null

                              ? `₹${Number(
                                  row.unitPrice
                                ).toFixed(2)}`

                              : "-"
                          }

                        </td>



                        {/* TOTAL PRICE */}

                        <td className="text-right delivery-price">

                          {
                            row.totalPrice != null

                              ? `₹${Number(
                                  row.totalPrice
                                ).toFixed(2)}`

                              : "-"
                          }

                        </td>



                        {/* STATUS */}

                        <td className="text-center">

                          <span className="delivery-status">

                            {
                              row.status ||
                              "-"
                            }

                          </span>

                        </td>


                      </tr>


                    )
                  )
                }


              </tbody>


            </table>


          </div>


        )
      }


    </div>

  );

}


export default DeliveredOrders;