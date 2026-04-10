import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { motion } from "framer-motion";

export default function App() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [editIndex, setEditIndex] = useState(null);

  const [form, setForm] = useState({
    srNo: "",
    product: "",
    customer: "",
    price: "",
    paid: false,
    method: "Cash",
  });

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("orders");
    if (saved) setOrders(JSON.parse(saved));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleCheckbox = () => {
    setForm({ ...form, paid: !form.paid });
  };

  const saveOrder = () => {
    if (!form.product || !form.customer || !form.price) return;

    if (editIndex !== null) {
      const updated = [...orders];
      updated[editIndex] = form;
      setOrders(updated);
      setEditIndex(null);
    } else {
      setOrders([...orders, form]);
    }

    setForm({
      srNo: "",
      product: "",
      customer: "",
      price: "",
      paid: false,
      method: "Cash",
    });
  };

  const deleteOrder = (index) => {
    const updated = orders.filter((_, i) => i !== index);
    setOrders(updated);
  };

  const editOrder = (index) => {
    setForm(orders[index]);
    setEditIndex(index);
  };

  const filteredOrders = orders.filter(
    (o) =>
      o.product.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.toLowerCase().includes(search.toLowerCase())
  );

  const totalSales = orders.reduce((sum, o) => sum + Number(o.price || 0), 0);

  const exportCSV = () => {
    const headers = ["SR No", "Product", "Customer", "Price", "Paid", "Method"];
    const rows = orders.map((o) => [
      o.srNo,
      o.product,
      o.customer,
      o.price,
      o.paid ? "Yes" : "No",
      o.method,
    ]);

    let csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows]
      .map((e) => e.join(","))
      .join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "orders.csv");
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 to-purple-100 p-6">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold text-center mb-6"
      >
        Beads & Blooms Orders
      </motion.h1>

      <Card className="max-w-3xl mx-auto p-4 shadow-xl rounded-2xl">
        <CardContent className="grid gap-4">
          <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />

          <Input placeholder="SR No" name="srNo" value={form.srNo} onChange={handleChange} />
          <Input placeholder="Product Name" name="product" value={form.product} onChange={handleChange} />
          <Input placeholder="Customer Name" name="customer" value={form.customer} onChange={handleChange} />
          <Input placeholder="Price" name="price" value={form.price} onChange={handleChange} />

          <div className="flex items-center gap-2">
            <Checkbox checked={form.paid} onCheckedChange={handleCheckbox} />
            <span>Payment Paid</span>
          </div>

          <select name="method" value={form.method} onChange={handleChange} className="p-2 border rounded-lg">
            <option>Cash</option>
            <option>Online</option>
          </select>

          <Button onClick={saveOrder} className="rounded-2xl">
            {editIndex !== null ? "Update Order" : "Save Order"}
          </Button>

          <Button onClick={exportCSV} className="bg-green-500 text-white rounded-2xl">
            Export to Excel
          </Button>
        </CardContent>
      </Card>

      <div className="max-w-4xl mx-auto mt-8">
        <h2 className="text-xl font-semibold mb-2">Total Sales: ₹{totalSales}</h2>

        <motion.table className="w-full bg-white rounded-2xl shadow-lg overflow-hidden">
          <thead className="bg-pink-200">
            <tr>
              <th className="p-2">SR No</th>
              <th className="p-2">Product</th>
              <th className="p-2">Customer</th>
              <th className="p-2">Price</th>
              <th className="p-2">Paid</th>
              <th className="p-2">Method</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((o, i) => (
              <tr key={i} className="text-center border-t">
                <td className="p-2">{o.srNo}</td>
                <td className="p-2">{o.product}</td>
                <td className="p-2">{o.customer}</td>
                <td className="p-2">₹{o.price}</td>
                <td className="p-2">{o.paid ? "Yes" : "No"}</td>
                <td className="p-2">{o.method}</td>
                <td className="p-2 flex gap-2 justify-center">
                  <Button onClick={() => editOrder(i)} className="bg-blue-500 text-white">Edit</Button>
                  <Button onClick={() => deleteOrder(i)} className="bg-red-500 text-white">Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </motion.table>
      </div>
    </div>
  );
}
