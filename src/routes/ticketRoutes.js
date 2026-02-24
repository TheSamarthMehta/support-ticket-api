const router = require("express").Router();
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");
const ticketController = require("../controllers/ticketController");

router.post("/", auth, role("USER", "MANAGER"), ticketController.createTicket);

router.get("/", auth, ticketController.getTickets);

router.patch(
  "/:id/assign",
  auth,
  role("MANAGER", "SUPPORT"),
  ticketController.assignTicket,
);

router.delete("/:id", auth, role("MANAGER"), ticketController.deleteTicket);

router.patch(
  "/:id/status",
  auth,
  role("MANAGER", "SUPPORT"),
  ticketController.updateStatus,
);

module.exports = router;
