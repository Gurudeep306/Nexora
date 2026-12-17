import { server } from 'nexora:server'
import { account } from './account.js'

const app = server()

const addresses = {
  "1": { id: "1", name: "Asha Rao", line: "14 Lake Road", landmark: "Opposite the bus stand", city: "Pune", pin: "411001" }
};

app.get('/account', (req, res) => {
  res.send(account.page({ addresses: Object.values(addresses) }))
})

app.put('/addresses/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;            // may contain only the fields that changed

  // 1️⃣  Verify address exists
  if (!addresses[id]) {
    return res.status(404).json({ error: `Address with id ${id} not found` });
  }

  // 2️⃣  Merge the existing address with the incoming fields
  //     (shallow merge – works because address fields are primitive)
  const updatedAddress = { ...addresses[id], ...updates };
  addresses[id] = updatedAddress;

  // 3️⃣  Respond with the updated object
  res.json(updatedAddress);
});

export default app
