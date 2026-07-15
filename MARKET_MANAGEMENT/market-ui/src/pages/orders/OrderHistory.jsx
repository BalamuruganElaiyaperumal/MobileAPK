import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaEdit,
  FaTrash,
} from "react-icons/fa";

import apiClient from "../../api/client";

function OrderHistory() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [deleteOrderData, setDeleteOrderData] =
    useState(null);

  const [showDeleteModal, setShowDeleteModal] =
    useState(false);

  const [deleting, setDeleting] = useState(false);

  // =========================
  // LOAD ORDER LIST
  // =========================

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    const userCode =
      localStorage.getItem("userCode");

    if (!userCode) {
      showMessage(
        "User information not found",
        "error"
      );

      return;
    }

    try {
      setLoading(true);

      const response =
        await apiClient.post(
          "/orders/list",
          {
            userCode: userCode,
          }
        );

      console.log(
        "ORDER LIST RESPONSE:",
        response.data
      );

      if (
        response.data?.statusCode === 1
      ) {
        showMessage(
          response.data?.errorDescription ||
            "Unable to load orders",
          "error"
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

      showMessage(
        error.response?.data
          ?.errorDescription ||
          "Unable to load orders",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // MESSAGE
  // =========================

  const showMessage = (
    text,
    type = "success"
  ) => {
    setMessage(text);
    setMessageType(type);

    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 2000);
  };

  // =========================
  // EDIT ORDER
  // =========================

  const handleEdit = (order) => {
    localStorage.removeItem(
      "newOrderDraft"
    );

    localStorage.setItem(
      "editOrder",
      JSON.stringify(order)
    );

    localStorage.setItem(
      "editOrderId",
      String(order.id)
    );

    navigate("/orders/new");
  };

  // =========================
  // OPEN DELETE POPUP
  // =========================

  const handleDeleteClick = (order) => {
    setDeleteOrderData(order);
    setShowDeleteModal(true);
  };

  // =========================
  // CLOSE DELETE POPUP
  // =========================

  const closeDeleteModal = () => {
    if (deleting) {
      return;
    }

    setShowDeleteModal(false);
    setDeleteOrderData(null);
  };

  // =========================
  // CONFIRM DELETE
  // =========================

  const confirmDelete = async () => {
    if (!deleteOrderData) {
      return;
    }

    try {
      setDeleting(true);

      const orderItemIds =
        deleteOrderData.orderItems?.map(
          (item) => item.id
        ) || [];

      const payload = {
        orderId: deleteOrderData.id,
        orderItemIds: orderItemIds,
      };

      console.log(
        "DELETE PAYLOAD:",
        payload
      );

      const response =
        await apiClient.post(
          "/orders/delete",
          payload
        );

      console.log(
        "DELETE RESPONSE:",
        response.data
      );

      if (
        response.data?.statusCode === 1
      ) {
        setShowDeleteModal(false);
        setDeleteOrderData(null);

        showMessage(
          response.data
            ?.errorDescription ||
            "Delete failed",
          "error"
        );

        return;
      }

      // Close popup
      setShowDeleteModal(false);
      setDeleteOrderData(null);

      // Refresh table immediately
      await loadOrders();

      // Show success below table
      showMessage(
        response.data?.message ||
          "Order deleted successfully",
        "success"
      );
    } catch (error) {
      console.error(
        "DELETE ERROR:",
        error
      );

      setShowDeleteModal(false);
      setDeleteOrderData(null);

      showMessage(
        error.response?.data
          ?.errorDescription ||
          error.response?.data?.message ||
          "Delete failed",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  // =========================
  // FORMAT DATE
  // =========================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(
      date
    ).toLocaleString();
  };

  return (
    <>
      <style>
        {`
          * {
            box-sizing: border-box;
          }

          .history-page {
            width: 92%;
            margin: 30px auto;
          }

          .history-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
          }

          .history-header h2 {
            margin: 0;
          }

          .back-button {
            display: flex;
            justify-content: center;
            align-items: center;

            width: 38px;
            height: 38px;

            border: none;
            border-radius: 50%;

            background: #f1f5f9;

            cursor: pointer;
          }

          .back-button:hover {
            background: #e2e8f0;
          }

          /* =====================
             TABLE
          ===================== */

          .table-wrapper {
            width: 100%;
            overflow-x: auto;
          }

          .history-table {
            width: 100%;
            border-collapse: collapse;
          }

          .history-table th,
          .history-table td {
            border: 1px solid #ddd;

            padding: 10px;

            text-align: center;

            white-space: nowrap;
          }

          .history-table th {
            background: #f8fafc;
          }

          .item-row {
            padding: 5px;

            border-bottom:
              1px solid #eee;
          }

          .item-row:last-child {
            border-bottom: none;
          }

          /* =====================
             ACTION BUTTONS
          ===================== */

          .action-buttons {
            display: flex;

            justify-content: center;

            gap: 8px;
          }

          .edit-button,
          .delete-button {
            display: flex;

            align-items: center;
            justify-content: center;

            border: none;

            padding: 8px 12px;

            color: white;

            cursor: pointer;

            border-radius: 4px;
          }

          .edit-button {
            background: #2563eb;
          }

          .delete-button {
            background: #dc2626;
          }

          .no-action {
            color: #94a3b8;
            font-size: 18px;
            font-weight: 600;
          }

          /* =====================
             TOP MESSAGE
          ===================== */

          .order-message {
            width: 100%;
            padding: 12px;
            margin-bottom: 18px;
            border-radius: 8px;
            text-align: center;
            color: white;
            font-size: 15px;
            font-weight: 600;
          }

          .order-message.success {
            background: #16a34a;
            color: white;
          }

          .order-message.error {
            background: #dc2626;
            color: white;
          }

          /* =====================
             DELETE MODAL
          ===================== */

          .modal-overlay {
            position: fixed;

            top: 0;
            left: 0;
            right: 0;
            bottom: 0;

            background:
              rgba(0, 0, 0, 0.45);

            display: flex;

            justify-content: center;
            align-items: center;

            z-index: 9999;
          }

          .delete-modal {
            width: 360px;

            max-width:
              calc(100% - 40px);

            background: white;

            padding: 25px;

            border-radius: 8px;

            text-align: center;

            box-shadow:
              0 10px 30px
              rgba(0, 0, 0, 0.2);
          }

          .delete-modal h3 {
            margin-top: 0;

            margin-bottom: 12px;

            font-size: 21px;
          }

          .delete-modal p {
            margin:
              0 0 20px 0;

            color: #475569;
          }

          .modal-actions {
            display: flex;

            justify-content: center;

            gap: 15px;
          }

          .yes-button,
          .no-button {
            min-width: 85px;

            padding: 10px 20px;

            border: none;

            color: white;

            cursor: pointer;

            border-radius: 4px;

            font-size: 14px;
          }

          .yes-button {
            background: #dc2626;
          }

          .no-button {
            background: #64748b;
          }

          .yes-button:disabled,
          .no-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          /* =====================
             MOBILE
          ===================== */

          @media (max-width: 600px) {
            .history-page {
              width: 100%;

              margin: 0;

              padding: 20px;
            }

            .history-header h2 {
              font-size: 26px;
            }

            .history-table {
              min-width: 900px;
            }

            .history-table th,
            .history-table td {
              padding: 10px 12px;
            }

            .delete-modal {
              width: 90%;
            }
          }
        `}
      </style>

      <div className="history-page">

        {/* HEADER */}

        <div className="history-header">
          <button
            type="button"
            className="back-button"
            onClick={() =>
             navigate(-1)
            }
          >
            <FaArrowLeft />
          </button>

          <h2>Order History</h2>
        </div>


{/* MESSAGE TOP */}

{message && (
  <div
    className={`order-message ${messageType}`}
  >
    {message}
  </div>
)}

        {/* ORDER TABLE */}

        <div className="table-wrapper">

          <table className="history-table">

            <thead>
              <tr>
                <th>S.No</th>
                <th>Order No</th>
                <th>Date</th>
                <th>Products</th>
                <th>Units</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="8">
                    Loading...
                  </td>
                </tr>

              ) : orders.length === 0 ? (

                <tr>
                  <td colSpan="8">
                    No orders found
                  </td>
                </tr>

              ) : (

                orders.map(
                  (order, index) => (

                    <tr key={order.id}>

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


                      {/* PRODUCTS */}

                      <td>
                        {order.orderItems?.map(
                          (item) => (

                            <div
                              key={item.id}
                              className="item-row"
                            >
                              {item.productName}
                            </div>

                          )
                        )}
                      </td>


                      {/* UNITS */}

                      <td>
                        {order.orderItems?.map(
                          (item) => (

                            <div
                              key={item.id}
                              className="item-row"
                            >
                              {item.unitName}
                            </div>

                          )
                        )}
                      </td>


                      {/* QUANTITY */}

                      <td>
                        {order.orderItems?.map(
                          (item) => (

                            <div
                              key={item.id}
                              className="item-row"
                            >
                              {item.quantity}
                            </div>

                          )
                        )}
                      </td>


                      {/* STATUS */}

                      <td>
                        {order.status}
                      </td>


                      {/* ACTION */}

                      <td>
                        {order.status === "PENDING" ? (

                          <div className="action-buttons">

                            <button
                              type="button"
                              className="edit-button"
                              onClick={() =>
                                handleEdit(order)
                              }
                              title="Edit Order"
                            >
                              <FaEdit />
                            </button>

                            <button
                              type="button"
                              className="delete-button"
                              onClick={() =>
                                handleDeleteClick(order)
                              }
                              title="Delete Order"
                            >
                              <FaTrash />
                            </button>

                          </div>

                        ) : (

                          <span className="no-action">
                            —
                          </span>

                        )}
                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>


        {/* SUCCESS / ERROR MESSAGE BELOW TABLE */}

        {message && (
          <div
            className={
              `bottom-message ${messageType}`
            }
          >
            {message}
          </div>
        )}

      </div>


      {/* DELETE CONFIRMATION POPUP */}

      {showDeleteModal && (

        <div className="modal-overlay">

          <div className="delete-modal">

            <h3>
              Confirm Delete
            </h3>

            <p>
              Are you sure you want to delete
              {" "}
              <strong>
                {deleteOrderData?.orderNo}
              </strong>
              ?
            </p>


            <div className="modal-actions">

              <button
                type="button"
                className="yes-button"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {
                  deleting
                    ? "Deleting..."
                    : "Yes"
                }
              </button>


              <button
                type="button"
                className="no-button"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                No
              </button>

            </div>

          </div>

        </div>

      )}

    </>
  );
}

export default OrderHistory;