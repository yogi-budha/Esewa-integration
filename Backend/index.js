const express = require("express");
const bodyParser = require("body-parser");
const connectToMongo = require("./config/dbConnect.js");
const { getEsewaPaymentHash, verifyEsewaPayment } = require("./utils/generateHash.js");
const Payment = require("./model/payment.model.js");
const Item = require("./model/product.model.js");
const PurchasedItem = require("./model/purcheseItems.model.js");
const cors = require("cors")
const app = express();
app.use(bodyParser.json());

app.use(cors())

if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

app.post("/initialize-esewa", async (req, res) => {
  try {
    const { itemId, totalPrice } = req.body;
    // Validate item exists and the price matches
    const itemData = await Item.findOne({
      _id: itemId,
      price: Number(totalPrice),
    });

    if (!itemData) {
      return res.status(400).send({
        success: false,
        message: "Item not found or price mismatch.",
      });
    }

    // Create a record for the purchase
    const purchasedItemData = await PurchasedItem.create({
      item: itemId,
      paymentMethod: "esewa",
      totalPrice: totalPrice,
    });

    // Initiate payment with eSewa
    const paymentInitiate = await getEsewaPaymentHash({
      amount: totalPrice,
      transaction_uuid: purchasedItemData._id,
    });

    // Respond with payment details
    res.json({
      success: true,
      payment: paymentInitiate,
      purchasedItemData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/complete-payment", async (req, res) => {
  const { data } = req.query; // Data received from eSewa's redirect
  console.log(data)

  try {
    // Verify payment with eSewa
    const paymentInfo = await verifyEsewaPayment(data);

    // Find the purchased item using the transaction UUID
    const purchasedItemData = await PurchasedItem.findById(
      paymentInfo.response.transaction_uuid
    );

    if (!purchasedItemData) {
      return res.status(500).json({
        success: false,
        message: "Purchase not found",
      });
    }

    // Create a new payment record in the database
    const paymentData = await Payment.create({
      pidx: paymentInfo.decodedData.transaction_code,
      transactionId: paymentInfo.decodedData.transaction_code,
      productId: paymentInfo.response.transaction_uuid,
      amount: purchasedItemData.totalPrice,
      dataFromVerificationReq: paymentInfo,
      apiQueryFromUser: req.query,
      paymentGateway: "esewa",
      status: "success",
    });

    // Update the purchased item status to 'completed'
    await PurchasedItem.findByIdAndUpdate(
      paymentInfo.response.transaction_uuid,
      { $set: { status: "completed" } }
    );

    // Respond with success message
    res.json({
      success: true,
      message: "Payment successful",
      paymentData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "An error occurred during payment verification",
      error: error.message,
    });
  }
});



app.post("/create-item", async (req, res) => {

  try {
    const {name,price,discription} = req.body
    if(!name||!price || !discription){
      return res.status(400).json({
        success:false,
        message:"please fill all the items"
      })
    }

    let itemData = await Item.create({name,price,discription});
   return res.json({
      success: true,
      item: itemData,
    });
  } catch (error) {
    console.log(error.message)
    return res.status(500).json({message:"internal server error"})
  }

});

app.get("/get-items",async(req,res)=>{
  try {
  const items =  await Item.find()

  if(!items){
    return res.status(400).json({
      message:"courses not found"
    })
  }
    return res.status(200).json({
      success:true,
      message:"successfully get the items",
      cources : items
    })
    
  } catch (error) {
    console.log(error.message)
    return res.status(500).json({
      success:false,
      message:"Internal server error"
    })
    
  }
})

app.get("/", function (req, res) {
  res.sendFile(__dirname + "/index.html");
});

app.listen(3001, () => {
  connectToMongo()
  console.log("Backend listening at http://localhost:3001");
});