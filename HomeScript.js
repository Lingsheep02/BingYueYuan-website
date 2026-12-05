// Helps cathch errors in the code
"use strict";

// Get references to the HTML elements
const welcomeText = document.getElementById("welcomeText");
const battleRecordBt = document.getElementById("BattleRecordBt");
const recordBox = document.getElementById("recordBox");

welcomeText.addEventListener("click", function () {
    welcomeText.textContent = "欢迎探索冰月渊！";
});

battleRecordBt.addEventListener("click", function () {
    recordBox.style.display = "block";
});

const rankingBt = document.getElementById("RankingBt");
const dateBt = document.getElementById("DateBt");
const registerBt = document.getElementById("RegisterBt");
const AdminLoginBt = document.getElementById("AdminLoginBt");

rankingBt.addEventListener("click", () => {

});

dateBt.addEventListener("click", () => {

    window.location.href = "DateFunction/DateIndex.html";

});

AdminLoginBt.addEventListener("click", () => {

    window.location.href = "AdminLogin/AdminLoginIndex.html";

});