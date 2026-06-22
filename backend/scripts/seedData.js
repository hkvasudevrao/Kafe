require("dotenv").config();
const mongoose = require("mongoose");
const Item = require("../models/Item");

const seedItems = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding");

    // Clear existing items
    await Item.deleteMany({});
    console.log("Cleared existing items");

    const items = [
      // Hot Coffees
      { It_name: "Latte Art Coffee", Price: 4.5, Images: ["/assets/latte_art.png"], FaceImage: "/assets/latte_art.png", Description: "A beautiful latte with intricate art.", Category: "Hot Coffees", Offer: 0 },
      { It_name: "Cappuccino", Price: 4.0, Images: ["/assets/latte_art.png"], FaceImage: "/assets/latte_art.png", Description: "Classic cappuccino with thick foam.", Category: "Hot Coffees", Offer: 5 },
      { It_name: "Mocha", Price: 5.0, Images: ["/assets/latte_art.png"], FaceImage: "/assets/latte_art.png", Description: "Chocolate flavored hot coffee.", Category: "Hot Coffees", Offer: 0 },
      { It_name: "Classic Espresso", Price: 2.5, Images: ["/assets/espresso_shot.png"], FaceImage: "/assets/espresso_shot.png", Description: "A perfect espresso shot with thick crema.", Category: "Hot Coffees", Offer: 0 },
      { It_name: "Double Espresso", Price: 3.5, Images: ["/assets/espresso_shot.png"], FaceImage: "/assets/espresso_shot.png", Description: "Double shot for extra energy.", Category: "Hot Coffees", Offer: 0 },
      { It_name: "Americano", Price: 3.0, Images: ["/assets/espresso_shot.png"], FaceImage: "/assets/espresso_shot.png", Description: "Espresso with hot water.", Category: "Hot Coffees", Offer: 0 },
      { It_name: "Macchiato", Price: 3.5, Images: ["/assets/espresso_shot.png"], FaceImage: "/assets/espresso_shot.png", Description: "Espresso with a dash of milk foam.", Category: "Hot Coffees", Offer: 0 },
      { It_name: "Flat White", Price: 4.0, Images: ["/assets/latte_art.png"], FaceImage: "/assets/latte_art.png", Description: "Espresso with microfoam.", Category: "Hot Coffees", Offer: 5 },
      
      // Iced Coffees
      { It_name: "Iced Latte", Price: 4.5, Images: ["/assets/latte_art.png"], FaceImage: "/assets/latte_art.png", Description: "Chilled latte over ice.", Category: "Iced Coffees", Offer: 10 },
      { It_name: "Iced Americano", Price: 3.0, Images: ["/assets/espresso_shot.png"], FaceImage: "/assets/espresso_shot.png", Description: "Refreshing iced espresso and water.", Category: "Iced Coffees", Offer: 0 },
      { It_name: "Iced Mocha", Price: 5.5, Images: ["/assets/latte_art.png"], FaceImage: "/assets/latte_art.png", Description: "Cold chocolate coffee with whipped cream.", Category: "Iced Coffees", Offer: 0 },
      
      // Pastries
      { It_name: "Butter Croissant", Price: 3.5, Images: ["/assets/butter_croissant.png"], FaceImage: "/assets/butter_croissant.png", Description: "Flaky, freshly baked butter croissant.", Category: "Pastries", Offer: 10 },
      { It_name: "Almond Croissant", Price: 4.0, Images: ["/assets/butter_croissant.png"], FaceImage: "/assets/butter_croissant.png", Description: "Croissant topped with toasted almonds.", Category: "Pastries", Offer: 0 },
      { It_name: "Chocolate Croissant", Price: 4.5, Images: ["/assets/butter_croissant.png"], FaceImage: "/assets/butter_croissant.png", Description: "Filled with dark chocolate.", Category: "Pastries", Offer: 0 },
      { It_name: "Cinnamon Roll", Price: 4.0, Images: ["/assets/butter_croissant.png"], FaceImage: "/assets/butter_croissant.png", Description: "Warm roll with cinnamon icing.", Category: "Pastries", Offer: 0 },
      
      // Desserts
      { It_name: "Chocolate Fudge Cake", Price: 5.5, Images: ["/assets/chocolate_cake.png"], FaceImage: "/assets/chocolate_cake.png", Description: "Decadent slice of rich chocolate fudge cake.", Category: "Desserts", Offer: 0 },
      { It_name: "Black Forest Cake", Price: 6.0, Images: ["/assets/chocolate_cake.png"], FaceImage: "/assets/chocolate_cake.png", Description: "Chocolate sponge with cherries.", Category: "Desserts", Offer: 5 },
      { It_name: "Brownie", Price: 3.5, Images: ["/assets/chocolate_cake.png"], FaceImage: "/assets/chocolate_cake.png", Description: "Chewy chocolate brownie.", Category: "Desserts", Offer: 0 },
      { It_name: "Chocolate Mousse", Price: 4.5, Images: ["/assets/chocolate_cake.png"], FaceImage: "/assets/chocolate_cake.png", Description: "Light and airy chocolate dessert.", Category: "Desserts", Offer: 0 },
      
      // Breakfast & Food
      { It_name: "Avocado Toast", Price: 8.5, Images: ["/assets/avocado_toast.png"], FaceImage: "/assets/avocado_toast.png", Description: "Avocado toast with a poached egg.", Category: "Breakfast", Offer: 15 },
      { It_name: "Spicy Avocado Toast", Price: 9.0, Images: ["/assets/avocado_toast.png"], FaceImage: "/assets/avocado_toast.png", Description: "Avocado toast with chili flakes.", Category: "Breakfast", Offer: 0 },
      { It_name: "Breakfast Sandwich", Price: 7.5, Images: ["/assets/avocado_toast.png"], FaceImage: "/assets/avocado_toast.png", Description: "Egg, cheese, and bacon on toast.", Category: "Breakfast", Offer: 0 },
      { It_name: "Vegan Toast", Price: 7.0, Images: ["/assets/avocado_toast.png"], FaceImage: "/assets/avocado_toast.png", Description: "Hummus and veggies on sourdough.", Category: "Lunch", Offer: 0 },
      { It_name: "Smoked Salmon Toast", Price: 10.5, Images: ["/assets/avocado_toast.png"], FaceImage: "/assets/avocado_toast.png", Description: "Toast topped with cream cheese and salmon.", Category: "Lunch", Offer: 0 }
    ];

    // Assign It_no manually to avoid insertMany duplicate key errors with nulls
    items.forEach((item, index) => {
      item.It_no = index + 1;
    });

    await Item.insertMany(items);
    console.log(`Successfully added ${items.length} items across multiple categories!`);

    process.exit();
  } catch (err) {
    console.error("Error seeding data:", err);
    process.exit(1);
  }
};

seedItems();
