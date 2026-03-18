import axios from "axios"

interface Order {
    orderId: string;
    fullName: string;
    phone: string;
    bikeBrand?: string;
    bikeModel?: string;
    year?: string;
    partName?: string;
    condition?: string;
    description?: string;
    image?: string;
}

export const sendTelegramNotification=async(order:Order)=>{
    const token=process.env.TELEGRAM_BOT_TOKEN
    const chatId=process.env.TELEGRAM_CHAT_ID


    const formatPhone = (phone: string = ""): string => { 
  let cleaned = phone.replace(/\D/g, "");
  
  if (cleaned.startsWith("0")) {
    cleaned = cleaned.slice(1);
  }

  if (!cleaned.startsWith("91")) {
    cleaned = "91" + cleaned;
  }

  return cleaned;
};
    
const whatsappNumber = formatPhone(order.phone);
const text = encodeURIComponent(
  `Hello 👋\n\nYour order ${order.orderId} has been received.\nWe are checking availability and will update you soon.`
);

    const dashboardUrl=`https://google.com`

    const message=`
    🚨 #*New Spare Part Request*

    🆔Order ID: ${order.orderId}
    👤Customer: ${order.fullName}
    📞Phone: ${order.phone}
    🏍️Bike: ${order.bikeModel}-${order.bikeBrand} ${order.year || ""}
    🔧Part: ${order.partName}
    📦condition:${order.condition}
    📑description:${order.description || "No Description"}
    📸 Image: ${order.image ? order.image : "No Image"}
`
    try {
        await axios.post(`https://api.telegram.org/bot${token}/sendMessage`,{
        chat_id:chatId,
        text:message,
        parse_mode: "Markdown",
        reply_markup:{
            inline_keyboard:[
                [
                     { text: "Open Dashboard", url: dashboardUrl }
                ],
                [
                     { text: "WhatsApp Customer", url: `https://wa.me/${whatsappNumber}?text=${text}` }
                ]
            ]
        }
    })
    } catch (error) {
         if (axios.isAxiosError(error)) {
        console.log("TELEGRAM ERROR:", error.response?.data || error.message);
    } else {
        console.log("TELEGRAM ERROR:", error);
    }
    }
    
}