import {
  Fragment,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  FaArrowLeft,
  FaEdit,
  FaTrash,
  FaEye,
} from "react-icons/fa";

import apiClient from "../../api/client";


function OrderList() {

  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const [expandedOrderId, setExpandedOrderId] =
    useState(null);



  /* =========================
     LOAD ORDERS ON PAGE OPEN
  ========================= */

  useEffect(() => {

    loadOrders();

  }, []);



  /* =========================
     LOAD ORDERS
  ========================= */

  const loadOrders = async () => {

    const userCode =
      localStorage.getItem("userCode");


    if (!userCode) {

      alert(
        "User information not found. Please login again."
      );

      navigate("/login");

      return;
    }


    const payload = {

      userCode: userCode,

    };


    try {

      setLoading(true);


      const response =
        await apiClient.post(
          "/orders/list",
          payload
        );


      console.log(
        "ORDER LIST RESPONSE:",
        response.data
      );


      /*
       * Backend:
       * statusCode 0 = success
       * statusCode 1 = error
       */

      if (response.data?.statusCode === 1) {

        alert(
          response.data?.errorDescription ||
          response.data?.message ||
          "Unable to load orders"
        );

        return;
      }


      setOrders(
        response.data?.responseContent || []
      );


    } catch (error) {

      console.error(
        "ORDER LIST ERROR:",
        error
      );


      alert(
        error.response?.data?.errorDescription ||
        error.response?.data?.message ||
        error.message ||
        "Unable to load orders"
      );


    } finally {

      setLoading(false);

    }

  };



  /* =========================
     VIEW ORDER ITEMS
  ========================= */

  const toggleOrderItems = (orderId) => {

    setExpandedOrderId(
      (currentId) =>

        currentId === orderId
          ? null
          : orderId

    );

  };



  /* =========================
     UPDATE ORDER
  ========================= */

  const handleUpdate = (order) => {

    /*
     * Selected complete order
     * localStorage-la save panrom.
     *
     * NewOrder page-la idha read
     * panni update mode set pannuvom.
     */

    localStorage.setItem(
      "editOrder",
      JSON.stringify(order)
    );


    /*
     * Existing new-order draft
     * edit order-oda mix aaga koodadhu.
     */

    localStorage.removeItem(
      "newOrderDraft"
    );


    navigate(
      "/home/new-order"
    );

  };



  /* =========================
     DELETE COMPLETE ORDER
  ========================= */

  const handleDelete = async (order) => {

    const confirmed =
      window.confirm(
        `Delete Order ${order.orderNo}?`
      );


    if (!confirmed) {

      return;

    }


    /*
     * Backend delete API:
     *
     * orderId
     * orderItemIds
     *
     * All item IDs send pannina,
     * all items delete aagum.
     *
     * Remaining count = 0 aana
     * order header-um delete aagum.
     */

    const orderItemIds =
      (order.orderItems || []).map(
        (item) => item.id
      );


    if (orderItemIds.length === 0) {

      alert(
        "No order items found"
      );

      return;

    }


    const payload = {

      orderId: order.id,

      orderItemIds: orderItemIds,

    };


    console.log(
      "DELETE PAYLOAD:",
      payload
    );


    try {

      const response =
        await apiClient.post(
          "/orders/delete",
          payload
        );


      console.log(
        "DELETE RESPONSE:",
        response.data
      );


      if (response.data?.statusCode === 1) {

        alert(
          response.data?.errorDescription ||
          response.data?.message ||
          "Delete Failed"
        );

        return;

      }


      alert(
        response.data?.message ||
        "Order Deleted Successfully"
      );


      /*
       * Deleted order expanded-a
       * irundha close panrom.
       */

      if (
        expandedOrderId === order.id
      ) {

        setExpandedOrderId(null);

      }


      /*
       * DB list refresh.
       */

      await loadOrders();


    } catch (error) {

      console.error(
        "DELETE ERROR:",
        error
      );


      alert(
        error.response?.data?.errorDescription ||
        error.response?.data?.message ||
        error.message ||
        "Delete Failed"
      );

    }

  };



  /* =========================
     DATE FORMAT
  ========================= */

  const formatDate = (dateValue) => {

    if (!dateValue) {

      return "-";

    }


    const date =
      new Date(dateValue);


    if (
      Number.isNaN(
        date.getTime()
      )
    ) {

      return dateValue;

    }


    return date.toLocaleDateString(
      "en-GB"
    );

  };



  /* =========================
     UI
  ========================= */

  return (

    <>

      <style>

        {`

          * {
            box-sizing: border-box;
          }


          /* =====================
             PAGE
          ===================== */

          .orders-page {

            width: 90%;

            margin: 30px auto;

          }



          /* =====================
             HEADER
          ===================== */

          .orders-header {

            display: flex;

            align-items: center;

            gap: 12px;

            margin-bottom: 25px;

          }


          .orders-header h2 {

            margin: 0;

          }


          .orders-back-button {

            width: 40px;

            height: 40px;

            display: flex;

            align-items: center;

            justify-content: center;

            border: none;

            border-radius: 50%;

            background: #f1f5f9;

            cursor: pointer;

            font-size: 18px;

          }


          .orders-back-button:hover {

            background: #e2e8f0;

          }



          /* =====================
             MAIN TABLE
          ===================== */

          .orders-table-wrapper {

            width: 100%;

            overflow-x: auto;

            -webkit-overflow-scrolling: touch;

          }


          .orders-table {

            width: 100%;

            border-collapse: collapse;

          }


          .orders-table th,
          .orders-table td {

            border: 1px solid #ddd;

            padding: 12px;

            text-align: center;

          }


          .orders-table th {

            background: #f8fafc;

            white-space: nowrap;

          }



          /* =====================
             STATUS
          ===================== */

          .status-badge {

            display: inline-block;

            padding: 5px 10px;

            border-radius: 20px;

            font-size: 13px;

            font-weight: 600;

            background: #fef3c7;

            color: #92400e;

          }



          /* =====================
             ACTION BUTTONS
          ===================== */

          .action-buttons {

            display: flex;

            justify-content: center;

            gap: 8px;

          }


          .action-button {

            border: none;

            padding: 8px 12px;

            border-radius: 5px;

            cursor: pointer;

            display: flex;

            align-items: center;

            justify-content: center;

            gap: 5px;

          }


          .view-button {

            background: #2563eb;

            color: white;

          }


          .edit-button {

            background: #f59e0b;

            color: white;

          }


          .delete-button {

            background: #dc2626;

            color: white;

          }



          /* =====================
             ORDER ITEM ROW
          ===================== */

          .items-row td {

            padding: 15px;

            background: #f8fafc;

          }


          .items-title {

            text-align: left;

            margin-top: 0;

            margin-bottom: 12px;

            color: #334155;

          }


          .items-table-wrapper {

            width: 100%;

            overflow-x: auto;

          }


          .items-table {

            width: 100%;

            border-collapse: collapse;

            background: white;

          }


          .items-table th,
          .items-table td {

            padding: 8px;

            border: 1px solid #ddd;

            text-align: center;

          }


          .items-table th {

            background: #e2e8f0;

          }



          /* =====================
             EMPTY / LOADING
          ===================== */

          .empty-orders {

            text-align: center;

            padding: 40px 10px;

            color: #64748b;

          }



          /* =====================
             MOBILE
          ===================== */

          @media (max-width: 600px) {


            .orders-page {

              width: 100%;

              margin: 0;

              padding: 20px;

            }


            .orders-header {

              margin-bottom: 22px;

            }


            .orders-header h2 {

              font-size: 27px;

            }


            .orders-table {

              min-width: 750px;

            }


            .action-button span {

              display: none;

            }


            .action-button {

              padding: 9px;

              min-width: 36px;

              min-height: 36px;

            }


            .items-table {

              min-width: 450px;

            }

          }

        `}

      </style>



      <div className="orders-page">


        {/* =====================
            HEADER
        ===================== */}

        <div className="orders-header">


          <button

            type="button"

            className="orders-back-button"

            onClick={() => navigate(-1)}

            aria-label="Back to dashboard"

          >

            <FaArrowLeft />

          </button>


          <h2>

            My Orders

          </h2>


        </div>



        {/* =====================
            CONTENT
        ===================== */}

        {loading ? (


          <div className="empty-orders">

            Loading Orders...

          </div>


        ) : orders.length === 0 ? (


          <div className="empty-orders">

            No Orders Found

          </div>


        ) : (


          <div className="orders-table-wrapper">


            <table className="orders-table">


              {/* =====================
                  TABLE HEADER
              ===================== */}

              <thead>

                <tr>

                  <th>
                    S.No
                  </th>

                  <th>
                    Order No
                  </th>

                  <th>
                    Order Date
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Total Price
                  </th>

                  <th>
                    Actions
                  </th>

                </tr>

              </thead>



              {/* =====================
                  TABLE BODY
              ===================== */}

              <tbody>


                {orders.map(
                  (order, index) => (


                    <Fragment
                      key={order.id}
                    >


                      {/* ORDER ROW */}

                      <tr>


                        <td>

                          {index + 1}

                        </td>


                        <td>

                          {order.orderNo}

                        </td>


                        <td>

                          {formatDate(
                            order.orderDate
                          )}

                        </td>


                        <td>

                          <span className="status-badge">

                            {order.status || "-"}

                          </span>

                        </td>


                        <td>

                          {order.totalPrice ?? 0}

                        </td>


                        <td>


                          <div className="action-buttons">


                            {/* VIEW */}

                            <button

                              type="button"

                              className="
                                action-button
                                view-button
                              "

                              onClick={() =>
                                toggleOrderItems(
                                  order.id
                                )
                              }

                              title="View Items"

                            >

                              <FaEye />

                              <span>
                                View
                              </span>

                            </button>



                            {/* UPDATE */}

                            <button

                              type="button"

                              className="
                                action-button
                                edit-button
                              "

                              onClick={() =>
                                handleUpdate(
                                  order
                                )
                              }

                              title="Update Order"

                            >

                              <FaEdit />

                              <span>
                                Update
                              </span>

                            </button>



                            {/* DELETE */}

                            <button

                              type="button"

                              className="
                                action-button
                                delete-button
                              "

                              onClick={() =>
                                handleDelete(
                                  order
                                )
                              }

                              title="Delete Order"

                            >

                              <FaTrash />

                              <span>
                                Delete
                              </span>

                            </button>


                          </div>


                        </td>


                      </tr>



                      {/* =====================
                          EXPANDED ITEMS
                      ===================== */}

                      {
                        expandedOrderId ===
                        order.id && (


                          <tr className="items-row">


                            <td colSpan="6">


                              <h4 className="items-title">

                                Order Items - {order.orderNo}

                              </h4>


                              <div className="items-table-wrapper">


                                <table className="items-table">


                                  <thead>

                                    <tr>

                                      <th>
                                        S.No
                                      </th>

                                      <th>
                                        Product
                                      </th>

                                      <th>
                                        Unit
                                      </th>

                                      <th>
                                        Quantity
                                      </th>

                                    </tr>

                                  </thead>


                                  <tbody>


                                    {
                                      (
                                        order.orderItems ||
                                        []
                                      ).length === 0 ? (


                                        <tr>

                                          <td colSpan="4">

                                            No Items Found

                                          </td>

                                        </tr>


                                      ) : (


                                        (
                                          order.orderItems ||
                                          []
                                        ).map(
                                          (
                                            item,
                                            itemIndex
                                          ) => (


                                            <tr
                                              key={
                                                item.id ||
                                                `${order.id}-${itemIndex}`
                                              }
                                            >


                                              <td>

                                                {
                                                  itemIndex +
                                                  1
                                                }

                                              </td>


                                              <td>

                                                {
                                                  item.productName
                                                }

                                              </td>


                                              <td>

                                                {
                                                  item.unitName
                                                }

                                              </td>


                                              <td>

                                                {
                                                  item.quantity
                                                }

                                              </td>


                                            </tr>


                                          )
                                        )

                                      )
                                    }


                                  </tbody>


                                </table>


                              </div>


                            </td>


                          </tr>


                        )
                      }


                    </Fragment>


                  )
                )}


              </tbody>


            </table>


          </div>


        )}


      </div>


    </>

  );

}


export default OrderList;