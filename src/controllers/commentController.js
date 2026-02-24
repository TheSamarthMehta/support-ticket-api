const Comment = require("../models/Comment");
const Ticket = require("../models/Ticket");

const canAccessTicket = (ticket, user) => {
  if (user.role === "MANAGER") return true;

  if (
    user.role === "SUPPORT" &&
    ticket.assignedTo?.toString() === user._id.toString()
  )
    return true;

  if (
    user.role === "USER" &&
    ticket.createdBy.toString() === user._id.toString()
  )
    return true;

  return false;
};

exports.addComment = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) return res.status(404).json({ msg: "Ticket not found" });

  if (!canAccessTicket(ticket, req.user))
    return res.status(403).json({ msg: "Forbidden" });

  const c = await Comment.create({
    ticketId: ticket._id,
    userId: req.user._id,
    comment: req.body.comment,
  });

  await c.populate("userId");

  res.status(201).json({
    id: c._id,
    comment: c.comment,
    user: {
      id: c.userId._id,
      name: c.userId.name,
      email: c.userId.email,
      role: {
        id: 0,
        name: c.userId.role,
      },
      created_at: c.userId.createdAt,
    },
    created_at: c.createdAt,
  });
};

exports.getComments = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) return res.status(404).json({ msg: "Ticket not found" });

  if (!canAccessTicket(ticket, req.user))
    return res.status(403).json({ msg: "Forbidden" });

  const list = await Comment.find({ ticketId: ticket._id }).populate("userId");

  res.json(
    list.map((c) => ({
      id: c._id,
      comment: c.comment,
      user: {
        id: c.userId._id,
        name: c.userId.name,
        email: c.userId.email,
        role: {
          id: 0,
          name: c.userId.role,
        },
        created_at: c.userId.createdAt,
      },
      created_at: c.createdAt,
    })),
  );
};

exports.editComment = async (req, res) => {
  const c = await Comment.findById(req.params.id).populate("userId");
  if (!c) return res.status(404).json({ msg: "Not found" });

  if (
    req.user.role !== "MANAGER" &&
    c.userId._id.toString() !== req.user._id.toString()
  )
    return res.status(403).json({ msg: "Forbidden" });

  c.comment = req.body.comment;
  await c.save();

  res.json({
    id: c._id,
    comment: c.comment,
    user: {
      id: c.userId._id,
      name: c.userId.name,
      email: c.userId.email,
      role: {
        id: 0,
        name: c.userId.role,
      },
      created_at: c.userId.createdAt,
    },
    created_at: c.createdAt,
  });
};

exports.deleteComment = async (req, res) => {
  const c = await Comment.findById(req.params.id).populate("userId");
  if (!c) return res.status(404).json({ msg: "Not found" });

  if (
    req.user.role !== "MANAGER" &&
    c.userId._id.toString() !== req.user._id.toString()
  )
    return res.status(403).json({ msg: "Forbidden" });

  await c.deleteOne();
  res.status(204).send();
};
