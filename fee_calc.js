// --- Helpers ---
function cleanNumber(id) {
  let el = document.getElementById(id);
  if (!el) return 0;
  let val = el.value || "0";
  return parseInt(val.replace(/,/g, ""), 10) || 0;
}

function formatWithCommas(el) {
  let val = el.value.replace(/,/g, "");
  if (val === "" || isNaN(val)) return;
  el.value = parseInt(val, 10).toLocaleString();
}

function attachFormatter(id) {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("input", () => formatWithCommas(el));
  }
}

// --- Fee Schedule Functions ---
function residentialFee(units) {
  if (units < 3) throw new Error("Minimum is 3 units");
  if (units <= 20) return 250 + (units - 3) * 25;
  return 690 + (units - 21) * 15;
}

function commercialFeeSqft(sqft) {
  if (sqft <= 9999) return 350;
  if (sqft <= 19999) return 450;
  if (sqft <= 29999) return 550;
  if (sqft <= 39999) return 650;
  if (sqft <= 49999) return 750;
  if (sqft <= 59999) return 850;
  return 950;
}

function tenantFeeSqft(sqft) {
  if (sqft <= 999) return 150;
  if (sqft <= 1999) return 200;
  if (sqft <= 2999) return 250;
  if (sqft <= 3999) return 350;
  if (sqft <= 4999) return 450;
  if (sqft <= 5999) return 550;
  if (sqft <= 6999) return 650;
  if (sqft <= 7999) return 750;
  if (sqft <= 8999) return 850;
  if (sqft <= 9999) return 950;
  throw new Error("Tenant space max is 9,999 sq. ft.");
}

function publicAssemblyFee(occupants) {
  if (occupants >= 50 && occupants <= 99) return 350;
  if (occupants >= 100 && occupants <= 199) return 450;
  if (occupants >= 200 && occupants <= 499) return 600;
  if (occupants >= 500) return 900;
  throw new Error("Public assembly starts at 50 occupants");
}

function addExtras(baseFee, grease, sump) {
  return baseFee + (grease + sump) * 150;
}

// --- UI Handling ---
function showFields() {
  const choice = document.getElementById("category").value;
  const inputs = document.getElementById("inputs");
  inputs.innerHTML = "";

  if (choice === "1") {
    inputs.innerHTML = `<label>Residential Units:</label><input type="text" id="units">`;
    attachFormatter("units");
  }
  else if (choice === "2") {
    inputs.innerHTML = `
      <label>Commercial Type:</label>
      <select id="ctype" onchange="showCommercialFields()">
        <option value="single">Single Tenant</option>
        <option value="multiple">Multiple Tenants</option>
      </select>
      <div id="commercialFields"></div>
    `;
    showCommercialFields();
  }
  else if (choice === "3") {
    inputs.innerHTML = `<label>Total Building Sq Ft:</label><input type="text" id="sqft">`;
    attachFormatter("sqft");
  }
  else if (choice === "4") {
    inputs.innerHTML = `<label>Number of Occupants:</label><input type="text" id="occupants">`;
    attachFormatter("occupants");
  }
  else if (choice === "5") {
    inputs.innerHTML = `
      <label>Inspection or Re-inspection:</label>
      <select id="food">
        <option value="i">Inspection ($250)</option>
        <option value="r">Re-inspection ($100)</option>
      </select>
    `;
  }
  else if (choice === "6") {
    inputs.innerHTML = `<label>Number of Tests (Sprinkler, Alarm, etc.):</label><input type="text" id="tests">`;
    attachFormatter("tests");
  }
  else if (choice === "7") {
    inputs.innerHTML = `
      <p>Other fees (flat, no calculation):</p>
      <ul>
        <li>First re-inspection = $100</li>
        <li>Additional re-inspection = $150</li>
        <li>Missed appointment = $100</li>
      </ul>
    `;
  }
}

function showCommercialFields() {
  const type = document.getElementById("ctype").value;
  const div = document.getElementById("commercialFields");
  div.innerHTML = "";

  if (type === "single") {
    div.innerHTML = `<label>Tenant Space Sq Ft:</label><input type="text" id="sqft">`;
    attachFormatter("sqft");
  } else {
    div.innerHTML = `
      <label>Total Building Sq Ft:</label><input type="text" id="b_sqft"><br>
      <label>Number of Tenants:</label><input type="text" id="num_tenants">
    `;
    attachFormatter("b_sqft");
    attachFormatter("num_tenants");
  }
}

function calculateFee() {
  const choice = document.getElementById("category").value;
  let totalFee = 0;

  try {
    if (choice === "1") {
      const units = cleanNumber("units");
      totalFee = residentialFee(units);
    }
    else if (choice === "2") {
      const type = document.getElementById("ctype").value;
      if (type === "single") {
        const sqft = cleanNumber("sqft");
        totalFee = commercialFeeSqft(sqft);
      } else {
        const b_sqft = cleanNumber("b_sqft");
        totalFee = commercialFeeSqft(b_sqft);
        const num = cleanNumber("num_tenants");
        let tenantTotal = 0;
        for (let i = 1; i <= num; i++) {
          const raw = prompt(`Tenant ${i} square footage:`) || "0";
          const sqft = parseInt(raw.replace(/,/g, ""), 10);
          tenantTotal += tenantFeeSqft(sqft);
        }
        totalFee += tenantTotal;
      }
    }
    else if (choice === "3") {
      const sqft = cleanNumber("sqft");
      totalFee = commercialFeeSqft(sqft);
    }
    else if (choice === "4") {
      const occ = cleanNumber("occupants");
      totalFee = publicAssemblyFee(occ);
    }
    else if (choice === "5") {
      const insp = document.getElementById("food").value;
      totalFee = insp === "i" ? 250 : 100;
    }
    else if (choice === "6") {
      const n = cleanNumber("tests");
      totalFee = n * 150;
    }
    else if (choice === "7") {
      totalFee = 0;
    }

    const grease = cleanNumber("grease");
    const sump = cleanNumber("sump");
    totalFee = addExtras(totalFee, grease, sump);

    document.getElementById("output").innerText = `TOTAL FEE: $${totalFee.toLocaleString()}`;
  } catch (err) {
    document.getElementById("output").innerText = "Error: " + err.message;
  }
}
