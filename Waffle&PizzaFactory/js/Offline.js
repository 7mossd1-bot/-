
const restaurantPhones = SETTINGS.restaurant.phones;

const callLink = document.getElementById("number");

if (callLink && restaurantPhones) {
    callLink.href = "tel:" + restaurantPhones[0];
}