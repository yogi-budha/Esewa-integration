import React, { useState } from "react";
import axios from "axios";

const CourseCard = ({ name, description, price, _id }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: price.toString(),
    tax_amount: "0",
    total_amount: price.toString(),
    product_code: "EPAYTEST",
    product_service_charge: "0",
    product_delivery_charge: "0",
    success_url: "http://localhost:3001/complete-payment",
    failure_url: "https://developer.esewa.com.np/failure",
    signed_field_names: "total_amount,transaction_uuid,product_code",
   
  });

  const handlePurchase = async () => {
    
    setLoading(true);
    try {
      // Get signature from backend
      const res = await axios.post("http://localhost:3001/initialize-esewa", {
        totalPrice: formData.total_amount,
        itemId: _id
      });
      console.log(res.data)
const signature = res.data.payment.signature
const transaction_uuid = res.data.purchasedItemData._id


    const form = document.createElement("form");
    form.method = "POST";
    form.action = "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
    form.target = "_blank";

    const fields = {
      amount: formData.amount,
      tax_amount: formData.tax_amount,
      total_amount: formData.total_amount,
      transaction_uuid: transaction_uuid,
      product_code: formData.product_code,
      product_service_charge: 0,
      product_delivery_charge: 0,
      success_url: formData.success_url,
      failure_url: formData.failure_url,
      signed_field_names: "total_amount,transaction_uuid,product_code",
      signature: signature,
    };

    console.log(fields)
    for (const key in fields) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = fields[key];
      form.appendChild(input);
    }

    document.body.appendChild(form);
    form.submit(); // ✅ Redirects user to eSewa login page
    form.remove();
  }
     catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm bg-white rounded-2xl shadow-lg p-5 border border-gray-200 hover:shadow-xl transition">
      <img
        src="https://tse2.mm.bing.net/th/id/OIP.kDCBfVMDiT_y_QPYnr93bAHaEK?rs=1&pid=ImgDetMain&o=7&rm=3g"
        alt={name}
        className="rounded-xl mb-4 w-full h-48 object-cover"
      />
      <h3 className="text-lg font-semibold mb-2 text-gray-800">{name}</h3>
      <p className="text-gray-600 text-sm mb-4">{description}</p>
      <p className="text-green-600 font-bold text-lg mb-4">NPR {price}</p>

      <form
        id={`form-${_id}`}
        action="https://rc-epay.esewa.com.np/api/epay/main/v2/form"
        method="POST"
        target="_blank"
      >
        {Object.entries(formData).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} readOnly />
        ))}

        <button
          type="button"
          onClick={handlePurchase}
          disabled={loading}
          className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-semibold"
        >
          {loading ? "Processing..." : "Purchase Course"}
        </button>
      </form>
    </div>
  );
};

export default CourseCard;
