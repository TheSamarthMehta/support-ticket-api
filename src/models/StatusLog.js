const mongoose = require("mongoose");

const statuslogSchema = new mongoose.Schema({
  ticketId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Ticket",
    required: true,
  },
  oldStatus: String,
  newStatus: String,

  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  changedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("StatusLog", statuslogSchema);
