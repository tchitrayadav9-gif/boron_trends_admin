import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getStoreSettings = async (req, res) => {
  try {
    let settings = await prisma.storeSettings.findFirst();
    if (!settings) {
      // Create defaults if not exists
      settings = await prisma.storeSettings.create({
        data: {
          storeName: "Boron Trends Men’s Wear",
          storeMobile: "+91 79891 63216",
          whatsappNumber: "+91 79891 63216",
          storeAddress: "Old Shilpa Hotel Opposite, Near Baaji Skin Care, Beside Boron Trends Men’s Wear, Bhongir",
          city: "Bhongir",
          district: "Yadadri Bhuvanagiri",
          state: "Telangana",
          pinCode: "508116",
          businessHours: "10:00 AM - 10:00 PM"
        }
      });
    }
    return res.json(settings);
  } catch (error) {
    console.error('Get settings error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

export const updateStoreSettings = async (req, res) => {
  try {
    const { 
      storeName, 
      storeMobile, 
      whatsappNumber, 
      storeAddress, 
      city, 
      district, 
      state, 
      pinCode, 
      businessHours, 
      supportEmail 
    } = req.body;

    let settings = await prisma.storeSettings.findFirst();
    
    if (settings) {
      settings = await prisma.storeSettings.update({
        where: { id: settings.id },
        data: {
          storeName,
          storeMobile,
          whatsappNumber,
          storeAddress,
          city,
          district,
          state,
          pinCode,
          businessHours,
          supportEmail
        }
      });
    } else {
      settings = await prisma.storeSettings.create({
        data: {
          storeName,
          storeMobile,
          whatsappNumber,
          storeAddress,
          city,
          district,
          state,
          pinCode,
          businessHours,
          supportEmail
        }
      });
    }

    return res.json({
      message: 'Store settings updated successfully.',
      settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
