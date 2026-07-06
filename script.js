const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzA2K993Tet_BXW1u-ygh2pSUY7WQhdY-cqQprguDoLwthpOlmWJtKc-9zWPGyiM4eM-Q/exec";

let transactionsProcessed = 0; 


function generateBill() {
  const nameInput = document.getElementById("customerName");
  const consumptionInput = document.getElementById("waterConsumption");
  const typeSelect = document.getElementById("customerType");
  const statusMsg = document.getElementById("statusMsg");
  const billOutput = document.getElementById("billOutput");

  const customerName = nameInput.value.trim();
  const consumption = parseFloat(consumptionInput.value);
  const customerType = typeSelect.value;

  if (customerName === "") {
    statusMsg.textContent = "Please enter the customer name.";
    statusMsg.className = "status-msg error";
    return;
  }

  if (isNaN(consumption) || consumption <= 0) {
    statusMsg.textContent = "Please enter a valid water consumption value.";
    statusMsg.className = "status-msg error";
    return;
  }

  let rate;
  switch (true) {
    case (consumption >= 1 && consumption <= 20):
      rate = 25.00;
      break;
    case (consumption >= 21 && consumption <= 40):
      rate = 35.00;
      break;
    case (consumption >= 41 && consumption <= 60):
      rate = 45.00;
      break;
    default:
      rate = 60.00; // Above 60
      break;
  }

  const amount = consumption * rate;

  let discountRate = 0;
  if (customerType === "Senior Citizen") {
    discountRate = 0.25;
  } else if (customerType === "Solo Parent") {
    discountRate = 0.15;
  } else {
    discountRate = 0;
  }

  const discount = amount * discountRate;
  const totalBill = amount - discount;

  const receiptLines = [];
  const divider = "=".repeat(34);
  const subDivider = "-".repeat(30);

  const lineData = [
    divider,
    "        WATER BILLING",
    divider,
    "",
    `Customer Name : ${customerName}`,
    `Customer Type : ${customerType}`,
    `Water Usage   : ${consumption} cu.m`,
    `Rate          : ₱${rate.toFixed(2)} / cu.m`,
    subDivider,
    `Amount        : ₱${amount.toFixed(2)}`,
    `Discount      : ₱${discount.toFixed(2)}`,
    subDivider,
    `TOTAL BILL    : ₱${totalBill.toFixed(2)}`,
    divider
  ];

  for (let i = 0; i < lineData.length; i++) {
    receiptLines.push(lineData[i]);
  }

  billOutput.innerHTML = receiptLines.join("\n");

  transactionsProcessed++;
  document.getElementById("transactionCounter").textContent =
    `Transactions Processed: ${transactionsProcessed}`;

  recordTransaction(customerName, consumption, customerType, rate, amount, discount, totalBill);

  statusMsg.textContent = "Bill generated successfully!";
  statusMsg.className = "status-msg success";
}

function recordTransaction(name, consumption, type, rate, amount, discount, total) {
  const payload = {
    customerName: name,
    waterConsumption: consumption,
    customerType: type,
    rate: rate,
    amount: amount,
    discount: discount,
    totalBill: total,
    timestamp: new Date().toLocaleString()
  };

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify(payload),
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    }
  })
  .then(() => {
    console.log("Transaction sent to Google Sheet.");
  })
  .catch(error => {
    console.error("Error recording transaction:", error);
  });
}

function resetForm() {
  document.getElementById("customerName").value = "";
  document.getElementById("waterConsumption").value = "";
  document.getElementById("customerType").value = "Regular";
  document.getElementById("billOutput").innerHTML = "";
  document.getElementById("statusMsg").textContent = "";
  document.getElementById("statusMsg").className = "status-msg";
}