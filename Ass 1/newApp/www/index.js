document.addEventListener("deviceready", onDeviceReady, false);

function onDeviceReady() {
  console.log("Cordova Ready");
}

function simulateRefresh() {}
function getDeviceInfo() {
  document.getElementById("device-model").textContent = device.model;

  document.getElementById("device-platform").textContent = device.platform;

  document.getElementById("cordova-version").textContent = device.cordova;

  document.getElementById("device-manufacturer").textContent =
    device.manufacturer;
}

function getLocation() {
  navigator.geolocation.getCurrentPosition(
    function (position) {
      document.getElementById("latitude").textContent =
        position.coords.latitude;

      document.getElementById("longitude").textContent =
        position.coords.longitude;

      document.getElementById("location-address").textContent =
        "Location loaded successfully";
    },

    function (error) {
      alert("Location Error: " + error.message);
    },
  );
}

function choosePhoto() {
  navigator.camera.getPicture(
    function (imageURI) {
      const img = document.getElementById("camera-preview");

      img.src = imageURI;

      img.style.display = "block";

      document.getElementById("camera-placeholder").style.display = "none";
    },

    function (message) {
      alert(message);
    },

    {
      sourceType: Camera.PictureSourceType.PHOTOLIBRARY,

      destinationType: Camera.DestinationType.DATA_URL,
    },
  );
}

function takePhoto() {
  navigator.camera.getPicture(
    function (imageData) {
      const img = document.getElementById("camera-preview");

      img.src = "data:image/jpeg;base64," + imageData;
      img.style.display = "block";

      document.getElementById("camera-placeholder").style.display = "none";
    },
    function (message) {
      alert("Camera failed: " + message);
    },
    {
      quality: 70,
      destinationType: Camera.DestinationType.DATA_URL,
      correctOrientation: true,
    },
  );
}

function checkNetwork() {
  let status = navigator.connection.type;

  document.getElementById("connection-type").textContent = status;

  if (status === "none") {
    document.getElementById("network-status").textContent = "Offline";
  } else {
    document.getElementById("network-status").textContent = "Online";
  }
}

function openEmail() {
  window.location.href = "mailto:chrisdanvic13@gmail.com";
}

function openWhatsApp() {
  window.open("https://wa.me/2349137328807", "_blank");
}

function openGitHub() {
  window.open("https://github.com/obimmavictor", "_blank");
}

function openLinkedIn() {
  window.open("https://linkedin.com/in/obimmavictor", "_blank");
}

document.addEventListener("deviceready", function () {
  setTimeout(function () {
    if (navigator.splashscreen) {
      navigator.splashscreen.hide();
    }
  }, 3000);
});
