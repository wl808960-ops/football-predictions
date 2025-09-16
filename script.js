let predictions = JSON.parse(localStorage.getItem("predictions")) || [];
let scores = JSON.parse(localStorage.getItem("scores")) || {};

updatePredictionsTable();
updateRankingTable();

// إضافة توقع جديد
document.getElementById("predictionForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const match = document.getElementById("match").value.trim();
  const prediction = document.getElementById("prediction").value.trim();

  if (!/^\d+-\d+$/.test(prediction)) {
    alert("الرجاء إدخال النتيجة بشكل صحيح (مثال: 2-1)");
    return;
  }

  predictions.push({ username, match, prediction, points: 0 });

  saveData();
  updatePredictionsTable();
  document.getElementById("predictionForm").reset();
});

// إدخال النتيجة النهائية وحساب النقاط
document.getElementById("resultForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const match = document.getElementById("resultMatch").value.trim();
  const finalResult = document.getElementById("finalResult").value.trim();

  if (!/^\d+-\d+$/.test(finalResult)) {
    alert("الرجاء إدخال النتيجة بشكل صحيح (مثال: 2-1)");
    return;
  }

  const [finalHome, finalAway] = finalResult.split("-").map(Number);

  predictions.forEach(p => {
    if (p.match === match) {
      const [predHome, predAway] = p.prediction.split("-").map(Number);

      let points = 0;
      if (predHome === finalHome && predAway === finalAway) {
        points = 2; // فقط إذا النتيجة صحيحة تماماً
      }

      p.points = points;
      scores[p.username] = (scores[p.username] || 0) + points;
    }
  });

  saveData();
  updatePredictionsTable();
  updateRankingTable();
  document.getElementById("resultForm").reset();
});

// تحديث جدول التوقعات
function updatePredictionsTable() {
  const table = document.getElementById("predictionsTable").querySelector("tbody");
  table.innerHTML = "";

  predictions.forEach(p => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${p.username}</td>
      <td>${p.match}</td>
      <td>${p.prediction}</td>
      <td>${p.points}</td>
    `;
    table.appendChild(row);
  });
}

// تحديث جدول الترتيب
function updateRankingTable() {
  const table = document.getElementById("rankingTable").querySelector("tbody");
  table.innerHTML = "";

  let ranking = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  ranking.forEach(([username, points], index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${username}</td>
      <td>${points}</td>
    `;
    table.appendChild(row);
  });
}

// حفظ البيانات في LocalStorage
function saveData() {
  localStorage.setItem("predictions", JSON.stringify(predictions));
  localStorage.setItem("scores", JSON.stringify(scores));
}

// زر إعادة تعيين البيانات مع كلمة سر
document.getElementById("resetButton").addEventListener("click", function() {
  const adminPassword = "admin123"; // كلمة سر المدير
  const enteredPassword = prompt("أدخل كلمة السر للمدير لتأكيد الحذف:");

  if (enteredPassword === null) return; // إلغاء

  if (enteredPassword === adminPassword) {
    const confirmReset = confirm("هل أنت متأكد أنك تريد مسح كل التوقعات والنقاط؟");
    if (confirmReset) {
      predictions = [];
      scores = {};
      saveData();
      updatePredictionsTable();
      updateRankingTable();
      alert("تم مسح كل البيانات بنجاح!");
    }
  } else {
    alert("كلمة السر غير صحيحة. لم يتم مسح البيانات!");
  }
});
