const Ticket = require("../models/Ticket");
const User = require("../models/User");

exports.createTicket = async (req, res) => {
  const { title, description, priority } = req.body;

  const ticket = await Ticket.create({
    title,
    description,
    priority,
    createdBy: req.user._id,
  });

  await ticket.populate("createdBy");

  res.status(201).json({
    id: ticket._id,
    title: ticket.title,
    description: ticket.description,
    status: ticket.status,
    priority: ticket.priority,

    created_by: {
      id: ticket.createdBy._id,
      name: ticket.createdBy.name,
      email: ticket.createdBy.email,
      role: { name: ticket.createdBy.role },
      created_at: ticket.createdBy.createdAt,
    },

    assigned_to: null,
    created_at: ticket.createdAt,
  });
};

exports.getTickets = async (req, res) => {
  let filter = {};

  if (req.user.role === "SUPPORT") filter.assignedTo = req.user._id;

  if (req.user.role === "USER") filter.createdBy = req.user._id;

  const tickets = await Ticket.find(filter)
    .populate("createdBy")
    .populate("assignedTo");

  const formatted = tickets.map((t) => ({
    id: t._id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,

    created_by: {
      id: t.createdBy._id,
      name: t.createdBy.name,
      email: t.createdBy.email,
      role: { name: t.createdBy.role },
      created_at: t.createdBy.createdAt,
    },

    assigned_to: t.assignedTo
      ? {
          id: t.assignedTo._id,
          name: t.assignedTo.name,
          email: t.assignedTo.email,
          role: { name: t.assignedTo.role },
          created_at: t.assignedTo.createdAt,
        }
      : null,

    created_at: t.createdAt,
  }));

  res.json(formatted);
};

exports.assignTicket = async (req, res) => {
  const { userId } = req.body;

  const support = await User.findById(userId);
  if (!support || support.role === "USER")
    return res.status(400).json({ msg: "Invalid support" });

  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    { assignedTo: userId },
    { new: true },
  )
    .populate("createdBy")
    .populate("assignedTo");

  res.json({
    id: ticket._id,
    title: ticket.title,
    description: ticket.description,
    status: ticket.status,
    priority: ticket.priority,

    created_by: {
      id: ticket.createdBy._id,
      name: ticket.createdBy.name,
      email: ticket.createdBy.email,
      role: { name: ticket.createdBy.role },
      created_at: ticket.createdBy.createdAt,
    },

    assigned_to: {
      id: ticket.assignedTo._id,
      name: ticket.assignedTo.name,
      email: ticket.assignedTo.email,
      role: { name: ticket.assignedTo.role },
      created_at: ticket.assignedTo.createdAt,
    },

    created_at: ticket.createdAt,
  });
};

exports.deleteTicket = async (req, res) => {
  const ticket = await Ticket.findByIdAndDelete(req.params.id);

  if (!ticket) return res.status(404).json({ msg: "Not found" });

  res.status(204).send();
};

const StatusLog = require("../models/StatusLog");

exports.updateStatus = async (req,res)=>{

 const { status } = req.body;

 const allowed = ["OPEN","IN_PROGRESS","RESOLVED","CLOSED"];

 if(!allowed.includes(status))
   return res.status(400).json({msg:"Invalid status"});

 const ticket = await Ticket.findById(req.params.id);

 if(!ticket) return res.status(404).json({msg:"Ticket not found"});

 const flow = ["OPEN","IN_PROGRESS","RESOLVED","CLOSED"];

 const currentIndex = flow.indexOf(ticket.status);
 const newIndex = flow.indexOf(status);

 if(newIndex !== currentIndex+1)
   return res.status(400).json({msg:"Invalid transition"});

 // Save log
 await StatusLog.create({
   ticketId: ticket._id,
   oldStatus: ticket.status,
   newStatus: status,
   changedBy: req.user._id
 });

 ticket.status = status;
 await ticket.save();

 await ticket.populate("createdBy assignedTo");

 res.json({
   id: ticket._id,
   title: ticket.title,
   description: ticket.description,
   status: ticket.status,
   priority: ticket.priority,

   created_by:{
     id:ticket.createdBy._id,
     name:ticket.createdBy.name,
     email:ticket.createdBy.email,
     role:{name:ticket.createdBy.role},
     created_at:ticket.createdBy.createdAt
   },

   assigned_to: ticket.assignedTo ? {
     id:ticket.assignedTo._id,
     name:ticket.assignedTo.name,
     email:ticket.assignedTo.email,
     role:{name:ticket.assignedTo.role},
     created_at:ticket.assignedTo.createdAt
   } : null,

   created_at:ticket.createdAt
 });
};
