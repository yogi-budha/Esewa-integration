const axios = require("axios");
const crypto = require("crypto");


async function getEsewaPaymentHash({ amount, transaction_uuid }) {
  try {
    const productCode = process.env.ESEWA_PRODUCT_CODE;
    const secretKey = process.env.ESEWA_SECRET_KEY;

    const data = `total_amount=${amount},transaction_uuid=${transaction_uuid},product_code=${productCode}`;

    const hash = crypto
      .createHmac("sha256", secretKey)
      .update(data)
      .digest("base64");

    return {
      signature: hash,
      signed_field_names: "total_amount,transaction_uuid,product_code",
    };
  } catch (error) {
    throw error;
  }
}



async function verifyEsewaPayment(encodedData) {
  try {
    // Decode base64 data from eSewa
    let decodedData = Buffer.from(encodedData, "base64").toString("utf8");
    decodedData = JSON.parse(decodedData);

    const secretKey = process.env.ESEWA_SECRET_KEY;

    // Recreate HMAC to verify authenticity
    const message = `transaction_code=${decodedData.transaction_code},status=${decodedData.status},total_amount=${decodedData.total_amount},transaction_uuid=${decodedData.transaction_uuid},product_code=${process.env.ESEWA_PRODUCT_CODE},signed_field_names=${decodedData.signed_field_names}`;
    const hash = crypto.createHmac("sha256", secretKey).update(message).digest("base64");

    console.log("Calculated:", hash);
    console.log("From eSewa:", decodedData.signature);

    if (hash !== decodedData.signature) {
      throw new Error("Invalid signature verification");
    }

    // Verify with eSewa API
    const response = await axios.get(
      `${process.env.ESEWA_GATEWAY_URL}/api/epay/transaction/status/` +
      `?product_code=${process.env.ESEWA_PRODUCT_CODE}` +
      `&total_amount=${decodedData.total_amount}` +
      `&transaction_uuid=${decodedData.transaction_uuid}`
    );

    if (response.data.status !== "COMPLETE") {
      throw new Error("Payment not completed");
    }

    return { response: response.data, decodedData };
  } catch (error) {
    console.error("Verification error:", error);
    throw error;
  }
}


module.exports = { verifyEsewaPayment, getEsewaPaymentHash };