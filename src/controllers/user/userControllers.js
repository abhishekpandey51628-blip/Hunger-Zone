import Restaurant from "../../models/restaurantModel.js";
// FIX: was "../../models/menuModel.js" (lowercase m) — actual file is "MenuModel.js"
import Menu from "../../models/MenuModel.js";

export async function showRestaurantMenu(req, res) {
    try {
        const restaurant = await Restaurant.findById(req.params.id);

        if (!restaurant) {
            return res.send("Restaurant not found");
        }

        const menu = await Menu.find({
            restaurant: req.params.id,
            isAvailable: true
        });

        const now = new Date();
        const hm = now.getHours() * 60 + now.getMinutes();

        const [oh, om] = (restaurant.openTime || "00:00").split(":");
        const [ch, cm] = (restaurant.closeTime || "23:59").split(":");

        const omin = parseInt(oh) * 60 + parseInt(om || 0);
        const cmin = parseInt(ch) * 60 + parseInt(cm || 0);

        let isOpenNow;
        if (omin <= cmin) {
            isOpenNow = hm >= omin && hm <= cmin;
        } else {
            isOpenNow = hm >= omin || hm <= cmin;
        }

        const finalStatus = (restaurant.isOpen !== false) && isOpenNow;

        res.render("user/restaurantMenu", {
            restaurant,
            menu,
            user: req.session.user || null,
            finalStatus
        });

    } catch (err) {
        console.log(err);
        res.redirect("/");
    }
}
