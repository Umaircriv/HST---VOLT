/* VOLT landing page data. Source: volt.com.pk product, dealer and contact pages (Dec 2026).
   Prices are ex-showroom PKR. Edit here; every section of the page reads from this file. */
window.VOLT = (function () {
  'use strict';
  const GRAPHENE_W = [24, 20000];
  const LITHIUM_W = [36, 30000];
  const MOTOR_W = [36, 30000];
  const STD_FEATURES = ['Reverse gear', 'NFC', 'Cruise control', 'Side stand sensor'];

  const models = [
    {
      id: 'thunder', name: 'THUNDER', tagline: 'Performance meets control', words: ['Powerful', 'Fast', 'Reliable'],
      url: 'https://volt.com.pk/pages/thunder-li', length: 1.8, spinColor: 'Blue', banner: 'thunder',
      colors: [['Black', '#141414', 'thunder_black'], ['Red', '#b3151c', 'thunder_red'], ['Blue', '#3a7fd6', 'thunder_blue'], ['Light Silver', '#c9ccce', 'thunder_silver']],
      features: null,
      variants: [
        { name: 'THUNDER', price: 181000, chem: 'Graphene', battery: '60V 26Ah 4G Graphene', v: 60, ah: 26, range: [85], speed: 50, motor: 1000, bw: GRAPHENE_W },
        { name: 'THUNDER Li+', price: 210000, chem: 'Lithium', battery: '60V 24Ah 4G Lithium', v: 60, ah: 24, range: [75], speed: 50, motor: 1000, bw: LITHIUM_W },
        { name: 'THUNDER Li Pro+', price: 242000, chem: 'LiFePO4', battery: '72V 30Ah Lithium Iron Phosphate', v: 72, ah: 30, range: [125], speed: 55, motor: 1200, bw: LITHIUM_W }
      ]
    },
    {
      id: 'storm', name: 'STORM', tagline: 'Built for everyday power', words: ['Efficient', 'Smooth', 'Reliable'],
      url: 'https://volt.com.pk/pages/volt-ev-storm', length: 1.85, spinColor: 'Black', banner: 'storm',
      colors: [['Black', '#141414', 'storm_black'], ['Red', '#b3151c', 'storm_red'], ['Blue', '#3a7fd6', 'storm_blue'], ['Grey', '#8b8e90', 'storm_grey']],
      features: STD_FEATURES,
      variants: [
        { name: 'STORM', price: 209000, chem: 'Graphene', battery: '72V 36Ah 4G Graphene', v: 72, ah: 36, range: [120], speed: 55, motor: 1200, tunable: true, bw: GRAPHENE_W }
      ]
    },
    {
      id: 'titan', name: 'TITAN', tagline: 'Power for every terrain', words: ['Strong', 'Stable', 'Efficient'],
      url: 'https://volt.com.pk/pages/titan-li-pro', length: 1.9, spinColor: 'Red', banner: 'titan',
      colors: [['Black', '#141414', 'titan_black'], ['Red', '#b3151c', 'titan_red'], ['Light Silver', '#c9ccce', 'titan_silver']],
      features: null,
      variants: [
        { name: 'TITAN', price: 240000, chem: 'Graphene', battery: '72V 36Ah 4G Graphene', v: 72, ah: 36, range: [125], speed: 65, motor: 1500, bw: GRAPHENE_W },
        { name: 'TITAN Li', price: 270000, chem: 'LiFePO4', battery: '72V 30Ah Lithium Iron Phosphate', v: 72, ah: 30, range: [105], speed: 60, motor: 1500, bw: LITHIUM_W },
        { name: 'TITAN Li Pro+', price: 310000, chem: 'LiFePO4', battery: '72V 40Ah Lithium Iron Phosphate', v: 72, ah: 40, range: [125], speed: 75, motor: 2000, bw: LITHIUM_W }
      ]
    },
    {
      id: 'cyclone', name: 'CYCLONE', tagline: 'Power for every terrain', words: ['Strong', 'Stable', 'Efficient'],
      url: 'https://volt.com.pk/pages/cyclone-li-pro', length: 1.95, spinColor: 'Black', banner: 'cyclone',
      colors: [['Black', '#141414', 'cyclone_black']],
      features: STD_FEATURES,
      variants: [
        { name: 'CYCLONE', price: 255000, chem: 'Graphene', battery: '72V 36Ah Graphene', v: 72, ah: 36, range: [80, 100], speed: 75, motor: 2000, bw: GRAPHENE_W },
        { name: 'CYCLONE Li Pro+', price: 325000, chem: 'LiFePO4', battery: '72V 40Ah Lithium Iron Phosphate', v: 72, ah: 40, range: [90, 110], speed: 75, motor: 2000, tunable: true, bw: LITHIUM_W }
      ]
    }
  ];

  // [city, dealer, address, phones]
  const dealers = [
    ['Lahore', 'VOLT EV City', 'Plot-8 Rashid Park, Durand Road', ['0310-4236006', '0309-4444262']],
    ['Lahore', 'VOLT DRIVE EVs', 'Canal Road, opposite main entrance of Bahria Town', ['0322-2226001']],
    ['Lahore', 'Chaudhry Brothers EV Bikes & Scooties', 'Adjacent Laurel Grammar School, Shalimar Link Road, Mughalpura', ['0335-4011333']],
    ['Lahore', '786 Traders', '90 Aziz Road, Chowk Nakhuda', ['0321-4073645', '0322-4569629']],
    ['Lahore', 'Adeel Motors', '5G Madina Heights, Moulana Shoukat Ali Road, Johar Town', ['0301-6010003', '0322-4170030']],
    ['Lahore', 'EV City McLeod Road', 'Chiniot Plaza, McLeod Road', ['0321-4841218']],
    ['Lahore', 'Volt EV City Walton Road', 'Mian Walton Road, near Qurban College, Yasrab Colony', ['0331-4004500']],
    ['Karachi', 'Volt EV Point North Karachi', 'Plot A-9/10, Sector 5-H, North Karachi', ['0300-2355529']],
    ['Karachi', 'Al-Meezan Autos', 'Shop 18-C, opposite MCB Bank, Akbar Road, Saddar', ['0332-7917415', '0302-2852516']],
    ['Karachi', 'Mirza Traders', 'Main Road, Orangi Town Sector 15', ['0322-3560019', '0310-3490080']],
    ['Karachi', 'Volt Ideal Motors', 'Plot C-31, Block B, Pakistan Homes, Shahrah-e-Ayesha, Gulistan-e-Johar', ['0322-2756377', '0321-8208385']],
    ['Peshawar', 'FLUX VOLT EV', 'Khadim Hussain Road, Saddar, Peshawar Cantt', ['0334-5108693', '0333-1670984']],
    ['Peshawar', 'Muhammad Aziz Khan Enterprises', 'Naguman Square, Shabqadar Road', ['0322-4678107']],
    ['Peshawar', 'Muhammad Danyal Enterprises', 'Nasir Bagh Road, Canal Bank Colony', ['0370-9255599']],
    ['Gujrat', 'Danish Volt EV', 'Jinnah Road, near Honda Home', ['0332-8360978']],
    ['Gujrat', 'Deluxe Electronics', 'Near GFC Fan, Kalra, G.T. Road', ['0316-7129453']],
    ['Gujrat', 'VOLT Kelani Gujrat', 'Kelani Motors, Chak, G.T. Road', ['0301-6215496']],
    ['Okara', 'Madina Motors & Leasing Co. (Branch 1)', 'Opposite Attock Petrol Pump, Faisalabad Road', ['0323-7577775', '0300-4900954']],
    ['Okara', 'Madina Motors & Leasing Co. (Branch 2)', 'Sarwar Chowk, Church Road', ['0323-7577775', '0300-4900954']],
    ['Gilgit', 'MIR Volt EV Gilgit Baltistan', 'Shaheed-e-Millat Road, Nagaral', ['0311-8988812']],
    ['Gilgit', 'Mir Multiple Autos', 'Shaheed-e-Millat Road, Nagaral', ['0311-8988812', '0349-3388812']],
    ['Faisalabad', 'SRM VOLT EV', 'Shops 3, 4 & 5, ground floor, Meherdeen Centre, Narwala Road', ['0328-1106705']],
    ['Hassan Abdal', 'Khan Khel Traders', 'Town Business Square Plaza, Main G.T. Road', ['0331-5559781', '0311-4551565']],
    ['Dera Ghazi Khan', 'JT Electronics', 'Building 104, Block 25, near Police B-Division', ['0334-6774342']],
    ['Mailsi', 'Hassan Motors', 'Multan Road', ['0300-7733432']],
    ['Sahiwal', 'GFIVE Traders', 'Near Maternity Hospital, Liaquat Shaheed Road', ['0306-6994451', '0300-6932514']],
    ['Katlang', 'Ayob Sons', 'Near Thana Road, Main Bazar', ['0312-8111016']],
    ['Dera Ismail Khan', 'ASEA EVs', 'Rahman Bikes Plaza, Multan Road', ['0337-9393931']],
    ['Shabqadar', 'Shabqadar Volt EV', 'Near Abbazai CNG, Shabqadar Road', ['0300-5838578']],
    ['Mian Channu', 'Ittehad Motors', 'G.T. Road, opposite Kachahri', ['0300-7897116']],
    ['Chichawatni', 'Club Volt EV', 'Jinnah Commercial, near Taj Mahal Hotel', ['0333-6604939', '0307-4977480']],
    ['Mardan', 'Prince Volt EV', 'Prince Honda Home, Mardan Trade Center, Shams Road', ['0300-5900076']],
    ['Charsadda', 'Premium Volt EV', 'Near Nisarabad, Mardan Road', ['0333-5967189']],
    ['Pabbi', 'Volt Pabbi', 'Opposite Makhi Masjid, Sareer Khan Market', ['0312-7149409']],
    ['Nawabshah', 'Taj VOLT EV', 'Near Al Fajar Restaurant, Sanghar Road', ['0300-3293110']],
    ['Quetta', 'VOLT EV Center Quetta', 'Faqeer Muhammad Road, near Usmani Masjid', ['0312-3366906']],
    ['Zafarwal', 'Amjad Volt EV', 'Narowal Road', ['0306-6434707']],
    ['Nankana Sahib', "Ali Trader's", 'Shora Khoti Road, Heera Public School', ['0300-4918405']],
    ['Liaquatpur', 'AK Motors', 'Phattak Road', ['0304-7799611']],
    ['Lodhran', 'Bhutta & Brothers', 'Super Chowk, Bahawalpur Road', ['0300-9191503']],
    ['Shergarh', 'Asif Autos & Electric Bike Center', 'Hatiyan Road, Shergarh, Mardan', ['0345-0599662']],
    ['Kahror Pakka', 'Mian Motors', 'Dunyapur Road', ['0301-2539411']],
    ['Marot', 'Zeeshan Motors', 'Highway Road, Fort Abbas', ['0346-7537310']],
    ['Narowal', 'Al-Madina Volt EV', 'Bijli Ghar Chowk, Pasrur Road', ['0301-6861374']],
    ['Phalia', 'Hazik VOLT EV', 'Ghania Road', ['0343-1572943']],
    ['Bahawalpur', 'Scooty House', 'Hasilpur Road', ['0300-3373812']],
    ['Pattoki', 'Tariq Motors', 'Multan Road, Darbar Sto', ['0300-8005053']],
    ['Kasur', 'Zaheer & Co', 'Purana Lari Adda, near Rangers School', ['0323-4420875']]
  ].map(function (d) { return { city: d[0], name: d[1], address: d[2], phones: d[3] }; });

  const contact = {
    uan: '021-111-300-375', uanTel: '+9221111300375',
    whatsapp: '0319 7205218', whatsappIntl: '923197205218',
    email: 'customersupport@volt.com.pk',
    address: 'Plot 21-E, Block L, Gulberg 3, Main Ferozepur Road, Lahore',
    hours: 'Monday to Friday, 10:00 am to 6:00 pm',
    map: 'https://www.google.com/maps/dir/?api=1&destination=31.5204,74.3587',
    social: [['Facebook', 'https://www.facebook.com/voltevpk/'], ['Instagram', 'https://www.instagram.com/ride_voltpk/'], ['TikTok', 'https://www.tiktok.com/@ridevoltpk']]
  };

  const MOTOR_WARRANTY = MOTOR_W;
  const rs = function (n) { return 'Rs ' + Math.round(n).toLocaleString('en-US'); };
  const rangeText = function (r) { return r.length > 1 ? r[0] + '–' + r[1] : String(r[0]); };
  const kwh = function (v) { return v.v * v.ah / 1000; };
  const warrantyText = function (w) { return w[0] + ' months or ' + w[1].toLocaleString('en-US') + ' km'; };
  const telHref = function (p) { return 'tel:+92' + p.replace(/\D/g, '').replace(/^0/, ''); };

  return { models: models, dealers: dealers, contact: contact, MOTOR_WARRANTY: MOTOR_WARRANTY,
    rs: rs, rangeText: rangeText, kwh: kwh, warrantyText: warrantyText, telHref: telHref };
})();
