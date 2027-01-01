export interface PolicyPage {
  title: string;
  description: string;
  sections: { heading: string; body: string[] }[];
}

export const POLICIES: Record<string, PolicyPage> = {
  shipping: {
    title: "Shipping Policy",
    description: "Dispatch times, delivery charges and delivery windows for Marwar Kart orders.",
    sections: [
      {
        heading: "Dispatch",
        body: ["Orders are packed and dispatched within 1-2 business days of confirmation. You'll get tracking details on WhatsApp or SMS once the parcel ships."],
      },
      {
        heading: "Delivery time",
        body: ["Most orders arrive in 3-9 days depending on your PIN code. Remote locations can take a little longer. Use the PIN code checker on any product page for an estimate."],
      },
      {
        heading: "Delivery charges",
        body: ["Delivery is free above the amount shown at checkout. Below that, a flat delivery fee applies. The exact charge is always shown before you place the order."],
      },
      {
        heading: "Cash on Delivery",
        body: ["Where available, you can pay in cash when the parcel arrives. Please keep the exact amount ready. Repeated refusal of COD parcels may lead to COD being disabled for your number."],
      },
    ],
  },
  returns: {
    title: "Return & Refund Policy",
    description: "How to return or exchange a Marwar Kart order within 7 days of delivery.",
    sections: [
      {
        heading: "7-day returns",
        body: ["You can request a return or exchange within 7 days of delivery. Items must be unused, unwashed and in the original packaging with tags."],
      },
      {
        heading: "Damaged or wrong item",
        body: ["Record a short unboxing video when you open the parcel. If the item is damaged, defective or not what you ordered, send us the video and order ID on WhatsApp and we'll arrange a replacement or refund."],
      },
      {
        heading: "Refunds",
        body: ["Approved refunds for prepaid orders go back to your UPI account within 5-7 working days of the returned item reaching us. For COD orders we refund to the UPI ID or bank account you share with us."],
      },
      {
        heading: "Not returnable",
        body: ["For hygiene reasons, earrings and other jewellery, innerwear and opened kitchen items cannot be returned unless they arrive damaged."],
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    description: "What personal information Marwar Kart collects and how it is used.",
    sections: [
      {
        heading: "What we collect",
        body: ["When you place an order we collect your name, mobile number, delivery address and the items you bought. Your cart, saved items and last order are stored in your own browser."],
      },
      {
        heading: "How we use it",
        body: ["We use your details only to confirm, ship and support your order, and to contact you about it on phone or WhatsApp. We do not sell your information."],
      },
      {
        heading: "Sharing",
        body: ["Your name, phone number and address are shared with our supplier and courier partners so they can deliver your parcel."],
      },
      {
        heading: "Your choices",
        body: ["To see or delete the information we hold about you, message us on WhatsApp with your order ID."],
      },
    ],
  },
};
