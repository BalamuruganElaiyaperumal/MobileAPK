import {
  useEffect,
  useState,
  useMemo,
} from "react";

import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import apiClient from "../../api/client";


function NewOrder() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [category, setCategory] = useState("");
  const [units, setUnits] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState("");
  const [quantity, setQuantity] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [editOrderId, setEditOrderId] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);

  // =========================
  // DRAFT ITEMS
  // =========================

  const [orderItems, setOrderItems] = useState(() => {
    try {
      const savedDraft = localStorage.getItem("newOrderDraft");

      if (!savedDraft) return [];

      const parsedDraft = JSON.parse(savedDraft);

      const validDraft = parsedDraft.filter(
        (item) => item.productCode && item.unitCode
      );

      if (validDraft.length !== parsedDraft.length) {
        localStorage.removeItem("newOrderDraft");
        return [];
      }

      return validDraft;
    } catch (error) {
      console.error("Draft read error:", error);
      localStorage.removeItem("newOrderDraft");
      return [];
    }
  });

  // =========================
  // AUTO SAVE DRAFT
  // =========================

  useEffect(() => {
    try {
      if (orderItems.length > 0) {
        localStorage.setItem(
          "newOrderDraft",
          JSON.stringify(orderItems)
        );
      } else {
        localStorage.removeItem("newOrderDraft");
      }
    } catch (error) {
      console.error("Draft save error:", error);
    }
  }, [orderItems]);

  // =========================
  // MESSAGE AUTO HIDE
  // =========================

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [message]);

  // =========================
  // UNIQUE PRODUCTS
  // =========================

  const uniqueProducts = useMemo(() => {
    return [
      ...new Map(
        products.map((item) => [
          item.id,
          item,
        ])
      ).values(),
    ];
  }, [products]);

  // =========================
  // LOAD PRODUCTS
  // =========================

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (products.length === 0) return;

    const savedEditOrder = localStorage.getItem("editOrder");
    if (!savedEditOrder) return;

    try {
      const editOrder = JSON.parse(savedEditOrder);
      setEditOrderId(editOrder.id);

      const mappedItems = (editOrder.orderItems || []).map((item) => {
        const product = products.find(
          (p) => p.product_code === item.productCode
        );

        const unit = products.find(
          (p) =>
            p.product_code === item.productCode &&
            p.unit_code === item.unitCode
        );

        return {
          productId: product?.id || "",
          productCode: item.productCode,
          productName: item.productName,
          category: product?.category_name || "",
          unitId: unit?.unit_id || "",
          unitCode: item.unitCode,
          unit: item.unitName,
          quantity: Number(item.quantity),
        };
      });

      setOrderItems(mappedItems);
      localStorage.removeItem("editOrder");
    } catch (error) {
      console.error("Edit order load error:", error);
    }
  }, [products]);

  const loadProducts = async () => {
    try {
      const payload = {
        dataCode: "PRODUCT_DROPDOWN",
      };

      const response = await apiClient.post(
        "/customdata/getdata",
        payload
      );

      console.log(
        "PRODUCT RESPONSE:",
        response.data
      );

      setProducts(
        response.data?.responseContent || []
      );
    } catch (error) {
      console.error(
        "Product API Error:",
        error
      );

      setMessage("Unable to load products");
      setMessageType("error");
    }
  };

  // =========================
  // PRODUCT CHANGE
  // =========================

  const handleProductChange = (e) => {
    const value = e.target.value;

    if (value === "") {
      setProductId("");
      setCategory("");
      setUnits([]);
      setSelectedUnit("");
      return;
    }

    const id = Number(value);

    setProductId(id);

    const product = products.find(
      (item) => item.id === id
    );

    if (product) {
      setCategory(
        product.category_name || ""
      );

      const unitList = products.filter(
        (item) => item.id === id
      );

      setUnits(unitList);
      setSelectedUnit("");
    }
  };

  // =========================
  // ADD ITEM
  // =========================

  const addItem = () => {
    if (!productId) {
      setMessage("Please Select Product");
      setMessageType("error");
      return;
    }

    if (!selectedUnit) {
      setMessage("Please Select Unit");
      setMessageType("error");
      return;
    }

    if (
      quantity === "" ||
      Number(quantity) <= 0
    ) {
      setMessage(
        "Please Enter Valid Quantity"
      );

      setMessageType("error");
      return;
    }

    const product = products.find(
      (item) =>
        item.id === Number(productId)
    );

    const unit = units.find(
      (item) =>
        String(item.unit_id) ===
        String(selectedUnit)
    );

    if (!product || !unit) {
      setMessage(
        "Product or Unit data not found"
      );

      setMessageType("error");
      return;
    }

    // IMPORTANT:
    // productCode and unitCode required
    // by backend OrderItemDTO

    const newItem = {
      productId: product.id,

      productCode:
        product.product_code ??
        product.productCode ??
        product.code ??
        String(product.id),

      productName:
        product.product_name,

      category:
        product.category_name,

      unitId:
        unit.unit_id,

      unitCode: unit.unit_code,

      unit:
        unit.unit_name,

      quantity:
        Number(quantity),
    };

    console.log(
      "ADDED ITEM:",
      newItem
    );

    if (editingIndex !== null) {
      setOrderItems((previousItems) =>
        previousItems.map((item, index) =>
          index === editingIndex ? newItem : item
        )
      );
      setEditingIndex(null);
    } else {
      setOrderItems((previousItems) => [
        ...previousItems,
        newItem,
      ]);
    }

    // CLEAR INPUT FORM ONLY

    setProductId("");
    setCategory("");
    setUnits([]);
    setSelectedUnit("");
    setQuantity("");
  };

  const handleRowEdit = (item, index) => {
    setEditingIndex(index);
    setProductId(item.productId);
    setCategory(item.category || "");

    const unitList = products.filter(
      (p) => p.id === Number(item.productId)
    );

    setUnits(unitList);
    setSelectedUnit(String(item.unitId));
    setQuantity(String(item.quantity));
  };

  // =========================
  // SAVE ORDER API
  // =========================

  const saveOrder = async () => {
    if (orderItems.length === 0) {
      setMessage(
        "Please add at least one item"
      );

      setMessageType("error");
      return;
    }

    const userCode =
      localStorage.getItem("userCode");

    if (!userCode) {
      setMessage(
        "User information not found. Please login again."
      );

      setMessageType("error");
      return;
    }

    // Check old draft items
    // without codes

    const invalidItem = orderItems.find(
      (item) =>
        !item.productCode ||
        !item.unitCode
    );

    if (invalidItem) {
      setMessage(
        "Old draft item found. Please clear draft and add items again."
      );

      setMessageType("error");
      return;
    }

    const payload = {
      id: editOrderId,
      userCode: userCode,

      status: "PENDING",

      orderItems: orderItems.map(
        (item) => ({
          productCode:
            item.productCode,

          unitCode:
            item.unitCode,

          quantity:
            Number(item.quantity),
        })
      ),
    };

    try {
      setLoading(true);

      console.log(
        "SAVE ORDER PAYLOAD:",
        payload
      );

      const response =
        await apiClient.post(
          "/orders/save",
          payload
        );

      console.log(
        "SAVE ORDER RESPONSE:",
        response.data
      );

      if (
        response.data?.statusCode === 1
      ) {
        setMessage(
          response.data
            ?.errorDescription ||
            response.data?.message ||
            "Order Save Failed"
        );

        setMessageType("error");
        return;
      }

      // SUCCESS

      setMessage(
        response.data?.message ||
        "Order Saved Successfully"
      );

      setMessageType("success");

      // CLEAR TABLE

      setOrderItems([]);

      // CLEAR DRAFT

      localStorage.removeItem(
        "newOrderDraft"
      );
      localStorage.removeItem("editOrder");
      setEditOrderId(null);

      // After success go order history

      setTimeout(() => {
        navigate("/orders/history");
      }, 1500);

    } catch (error) {
      console.error(
        "SAVE ORDER ERROR:",
        error
      );

      setMessage(
        error.response?.data
          ?.errorDescription ||
          error.response?.data?.message ||
          error.message ||
          "Order Save Failed"
      );

      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  // =========================
  // BACK
  // =========================

  const goBackToDashboard = () => {
  navigate(-1);
};

  return (
    <>
      <style>
        {`
          * {
            box-sizing: border-box;
          }

          .new-order-page {
            width: 90%;
            margin: 30px auto;
          }

          .new-order-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
          }

          .new-order-header h2 {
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
            font-size: 18px;
            cursor: pointer;
          }

          .back-button:hover {
            background: #e2e8f0;
          }

          .order-message {
            padding: 12px;
            margin-bottom: 18px;
            border-radius: 8px;
            text-align: center;
            color: white;
            font-size: 15px;
          }

          .order-message.success {
            background: #16a34a;
          }

          .order-message.error {
            background: #dc2626;
          }

          .order-form {
            display: grid;

            grid-template-columns:
              1.3fr
              1.8fr
              1fr
              1.8fr
              auto;

            align-items: end;
            width: 100%;
          }

          .form-field {
            min-width: 0;
          }

          .form-field label {
            display: block;
          }

          .form-control {
            width: 100%;
            height: 39px;
            padding: 8px 12px;
            border: 1px solid #777;
            background: white;
          }

          .add-button {
            height: 39px;
            padding: 0 20px;
            min-width: 67px;
            cursor: pointer;
          }

          .table-wrapper {
            width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            margin-top: 20px;
          }

          .order-table {
            width: 100%;
            border-collapse: collapse;
          }

          .order-table th,
          .order-table td {
            border: 1px solid #ddd;
            padding: 10px;
            text-align: center;
            white-space: nowrap;
          }

          .save-button {
            margin-top: 18px;
            padding: 12px 30px;
            background: #16a34a;
            color: white;
            border: none;
            cursor: pointer;
          }

          .save-button:disabled {
            background: #86c99b;
            cursor: not-allowed;
          }

          @media (max-width: 600px) {
            .new-order-page {
              width: 100%;
              margin: 0;
              padding: 20px;
              overflow-x: hidden;
            }

            .new-order-header {
              margin-top: 5px;
              margin-bottom: 25px;
            }

            .new-order-header h2 {
              font-size: 28px;
            }

            .back-button {
              width: 40px;
              height: 40px;
              font-size: 19px;
            }

            .order-form {
              grid-template-columns:
                1fr 1fr;

              gap: 14px 10px;
            }

            .form-field label {
              margin-bottom: 5px;
              font-size: 15px;
            }

            .form-control {
              height: 44px;
              font-size: 15px;
              border-radius: 4px;
            }

            .add-button-wrapper {
              grid-column: 1 / -1;
            }

            .add-button {
              width: 100%;
              height: 44px;
              font-size: 16px;
            }

            .table-wrapper {
              margin-top: 22px;
            }

            .order-table {
              min-width: 600px;
            }

            .order-table th,
            .order-table td {
              padding: 12px 14px;
            }

            .save-button {
              width: 100%;
              height: 48px;
              font-size: 16px;
              margin-top: 20px;
            }
          }
        `}
      </style>

      <div className="new-order-page">

        <div className="new-order-header">
          <button
            type="button"
            className="back-button"
            onClick={goBackToDashboard}
            aria-label="Back to dashboard"
          >
            <FaArrowLeft />
          </button>

          <h2>{editOrderId ? "Edit Order" : "New Order"}</h2>
        </div>

        {message && (
          <div
            className={
              `order-message ${messageType}`
            }
          >
            {message}
          </div>
        )}

        <div className="order-form">

          <div className="form-field">
            <label>Product</label>

            <select
              className="form-control"
              value={productId}
              onChange={
                handleProductChange
              }
            >
              <option value="">
                Select Product
              </option>

              {uniqueProducts.map(
                (item) => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.product_name}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="form-field">
            <label>Category</label>

            <input
              className="form-control"
              value={category}
              readOnly
            />
          </div>

          <div className="form-field">
            <label>Unit</label>

            <select
              className="form-control"
              value={selectedUnit}
              onChange={(e) =>
                setSelectedUnit(
                  e.target.value
                )
              }
            >
              <option value="">
                Select Unit
              </option>

              {units.map(
                (item) => (
                  <option
                    key={item.unit_id}
                    value={item.unit_id}
                  >
                    {item.unit_name}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="form-field">
            <label>Quantity</label>

            <input
              className="form-control"
              type="number"
              inputMode="numeric"
              min="1"
              value={quantity}
              onChange={(e) =>
                setQuantity(
                  e.target.value
                )
              }
            />
          </div>

          <div className="add-button-wrapper">
            <button
              type="button"
              className="add-button"
              onClick={addItem}
            >
              {editingIndex !== null ? "Update Item" : "Add"}
            </button>
          </div>

        </div>

        <div className="table-wrapper">

          <table className="order-table">

            <thead>
              <tr>
                <th>S.No</th>
                <th>Product</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Quantity</th>
                {editOrderId && <th>Action</th>}
              </tr>
            </thead>

            <tbody>

              {orderItems.length === 0 ? (
                <tr>
                  <td colSpan={editOrderId ? 6 : 5}>
                    No items added
                  </td>
                </tr>
              ) : (
                orderItems.map(
                  (item, index) => (
                    <tr
                      key={
                        `${item.productId}-${item.unitId}-${index}`
                      }
                    >
                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {item.productName}
                      </td>

                      <td>
                        {item.category}
                      </td>

                      <td>
                        {item.unit}
                      </td>

                      <td>
                        {item.quantity}
                      </td>

                      {editOrderId && (
                        <td>
                          <button
                            type="button"
                            onClick={() => handleRowEdit(item, index)}
                          >
                            Edit
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>

        <button
          type="button"
          className="save-button"
          onClick={saveOrder}
          disabled={loading}
        >
          {
            loading
              ? "Saving..."
              : editOrderId
                ? "Update Order"
                : "Save Order"
          }
        </button>

      </div>
    </>
  );
}

export default NewOrder;