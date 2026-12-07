const express = require("express")
const router = express.Router();

const { getusers , getuserbyId, updateuserprofile } = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.get("/getUsers",
    authmiddleware,
    authorizedrole("admin"),
    getusers
)

router.get("/getuserbyId",
    authmiddleware,
    getuserbyId
)

router.patch("/updateuser",
    authmiddleware,
    authorizedrole("admin"),
    updateuserprofile
)

module.exports = router;