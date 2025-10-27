import React, { useState } from "react";

const EsewaForm = () => {
  const [formData, setFormData] = useState({
    amount: "500",
    tax_amount: "0",
    total_amount: "500",
    transaction_uuid: "6612d14f0fa8f07dc031ce99",
    product_code: "EPAYTEST",
    product_service_charge: "0",
    product_delivery_charge: "0",
    success_url: "http://localhost:3001/complete-payment",
    failure_url: "https://developer.esewa.com.np/failure",
    signed_field_names: "total_amount,transaction_uuid,product_code",
    signature: "4Ov7pCI1zIOdwtV2BRMUNjz1upIlT/COTxfLhWvVurE=",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-lg rounded-xl border">
      <h2 className="text-xl font-semibold text-center text-green-600 mb-4">
        eSewa Payment
      </h2>

      <p className="text-sm mb-4 text-gray-600">
        <b>Test ID:</b> 9806800001/2/3/4/5 <br />
        <b>Password:</b> Nepal@123 <br />
        <b>MPIN:</b> 1122 <br />
        <b>Token:</b> 123456
      </p>

      <form
        action="https://rc-epay.esewa.com.np/api/epay/main/v2/form"
        method="POST"
        target="_blank"
      >
        {Object.keys(formData).map((key) => (
          <div key={key} className="mb-3">
            <label className="block text-sm font-medium text-gray-700 capitalize">
              {key.replaceAll("_", " ")}
            </label>
            <input
              type="text"
              name={key}
              value={formData[key]}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1 focus:ring-2 focus:ring-green-400"
            />
          </div>
        ))}

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-2 rounded-md font-semibold hover:bg-green-700 transition"
        >
          Pay with eSewa
        </button>
      </form>
    </div>
  );
};

export default EsewaForm;
