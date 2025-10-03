const activityOptions = {
  "Driving (10km)": { emission: 2.3, category: "Transport" },
  "Bus Ride (10km)": { emission: 0.7, category: "Transport" },
  "Flight (1hr)": { emission: 90, category: "Transport" },
  "Meat-based Meal": { emission: 5.5, category: "Food" },
  "Vegetarian Meal": { emission: 2.0, category: "Food" },
  "Consuming dairy products (per1kg)": { emission: 4.9, category: "Food" },
  "Laundry (1 Load)": { emission: 1.2, category: "Household" },
  "indoor heating (2 hrs)": { emission: 50, category: "Household" },
  "Taking hot shower(30min)":{emission:6, category:"Household"}
};


function addRow() {
  const tableBody = document.getElementById("table-body");
  const newRow = document.createElement("tr");

  const activityCell = document.createElement("td");
  const select = document.createElement("select");

  //add activities for user to select 
  Object.keys(activityOptions).forEach((activity) => {
    const option = document.createElement("option");
    option.value = activity;
    option.textContent = activity;
    select.appendChild(option);
  });

  activityCell.appendChild(select);
  newRow.appendChild(activityCell);

  const emissionCell = document.createElement("td");
  emissionCell.textContent = activityOptions[select.value].emission;
  newRow.appendChild(emissionCell);

  select.addEventListener("change", function () {
    emissionCell.textContent = activityOptions[select.value].emission;
    // saveData();
  });

  tableBody.appendChild(newRow);
  // saveData();
}
let chart; // global chart instance

function calculateTotal() {
  const tableBody = document.getElementById("table-body");
  let total = 0;
  const categoryTotals = {};

  for (let row of tableBody.rows) {
    const activity = row.cells[0].firstChild.value || row.cells[0].textContent;
    const emission = parseFloat(row.cells[1].textContent);
    total += emission;

    const category = activityOptions[activity].category;
    categoryTotals[category] = (categoryTotals[category] || 0) + emission;
  }

  document.getElementById(
    "total-co2"
  ).textContent = `Total CO2 Emission: ${total.toFixed(2)} kg`;

  updateChart(categoryTotals);


}

function updateChart(categoryTotals) {
  const ctx = document.getElementById("footprintChart").getContext("2d");

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  if (chart) chart.destroy(); 

  chart = new Chart(ctx, {
    type: "pie", 
    data: {
      labels,
      datasets: [
        {
          label: "CO2 by Category",
          data,
          backgroundColor: ["#00ffc4", "#004d40", "#1c1d20"], 
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

async function saveActivity(activity, emission, category) {
  await fetch("/add-activity", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activity, emission, category }),
  });
}


