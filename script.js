// 1. ตั้งค่าแผนที่
const map = L.map('map').setView([13.75, 100.52], 11);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap'
}).addTo(map);

// 2. ฟังก์ชันอัปเดต Sidebar
function updateSidebar(name, type, desc) {
    const infoBox = document.getElementById('info-box');
    infoBox.innerHTML = `
        <div style="animation: fadeIn 0.4s;">
            <h3 style="color:#58a6ff; margin:0 0 5px 0;">📍 ${name}</h3>
            <span style="background:#238636; color:white; padding:2px 10px; border-radius:12px; font-size:0.8em;">${type}</span>
            <hr style="border:0.1px solid #333; margin:15px 0;">
            <p style="color:#e1e4e8; line-height:1.6;">${desc}</p>
        </div>
    `;
}

// 3. ข้อมูลรายมิติ
const spatialData = {
    transport: [
        { name: "BTS สยาม", lat: 13.7455, lng: 100.5344, desc: "ศูนย์กลางการเปลี่ยนสายรถไฟฟ้าใจกลางเมือง" },
        { name: "MRT สุขุมวิท", lat: 13.7374, lng: 100.5612, desc: "จุดเชื่อมต่อย่านธุรกิจสำคัญ (Asoke Interchange)" },
        { name: "สถานีกลางบางซื่อ", lat: 13.8039, lng: 100.5407, desc: "ศูนย์กลางระบบรางและรถไฟความเร็วสูง" }
    ],
    food: [
        { name: "ตลาดสามย่าน", lat: 13.7344, lng: 100.5283, desc: "แหล่งอาหารราคาย่อมเยาและวัตถุดิบชุมชน" },
        { name: "ย่านบรรทัดทอง", lat: 13.7420, lng: 100.5220, desc: "ย่านเศรษฐกิจอาหารยอดนิยม" },
        { name: "เยาวราช", lat: 13.7410, lng: 100.5106, desc: "แหล่งความมั่นคงทางอาหารเชิงวัฒนธรรม" }
    ],
    risk: [
        { name: "พื้นที่เสี่ยงน้ำท่วม: ลาดพร้าว", coords: [[13.80, 100.56], [13.82, 100.56], [13.82, 100.59], [13.80, 100.59]], desc: "พื้นที่ลุ่มต่ำ มักเกิดน้ำท่วมขังรอการระบาย" },
        { name: "พื้นที่เสี่ยงน้ำท่วม: รามคำแหง", coords: [[13.75, 100.60], [13.77, 100.60], [13.77, 100.63], [13.75, 100.63]], desc: "พื้นที่เสี่ยงภัยพิบัติน้ำท่วมขังซ้ำซาก" }
    ],
    shelter: [
        { name: "จุดรวมพล: อุทยาน 100 ปี จุฬาฯ", lat: 13.7392, lng: 100.5242, desc: "พื้นที่รับน้ำของเมืองและจุดพักพิงปลอดภัย" },
        { name: "จุดรวมพล: สนามหลวง", lat: 13.7550, lng: 100.4930, desc: "พื้นที่โล่งกว้างรองรับเหตุฉุกเฉิน" }
    ]
};

// 4. สร้าง Layer Groups
const transportGroup = L.layerGroup();
const foodGroup = L.layerGroup();
const disasterGroup = L.layerGroup(); // เลเยอร์นี้คุมทั้ง Polygon และ Marker ภัยพิบัติ

// 5. วาดข้อมูล
spatialData.transport.forEach(p => {
    L.circleMarker([p.lat, p.lng], { radius: 9, fillColor: "#58a6ff", color: "#fff", weight: 2, fillOpacity: 0.9 })
     .addTo(transportGroup).on('click', () => updateSidebar(p.name, "การเข้าถึงระบบขนส่ง", p.desc));
});

spatialData.food.forEach(p => {
    L.circleMarker([p.lat, p.lng], { radius: 9, fillColor: "#3fb950", color: "#fff", weight: 2, fillOpacity: 0.9 })
     .addTo(foodGroup).on('click', () => updateSidebar(p.name, "ความมั่นคงทางอาหาร", p.desc));
});

spatialData.risk.forEach(p => {
    L.polygon(p.coords, { color: "#f85149", weight: 1, fillOpacity: 0.4 })
     .addTo(disasterGroup).on('click', () => updateSidebar(p.name, "ความเสี่ยงภัยพิบัติ", p.desc));
});

spatialData.shelter.forEach(p => {
    L.circleMarker([p.lat, p.lng], { radius: 10, fillColor: "#d29922", color: "#fff", weight: 2, fillOpacity: 1 })
     .addTo(disasterGroup).on('click', () => updateSidebar(p.name, "จุดรวมพลปลอดภัย", p.desc));
});

// 6. ขอบเขตกรุงเทพฯ (Bangkok Boundary)
fetch('https://raw.githubusercontent.com/apisit/thailand.json/master/provinces/bangkok.json')
    .then(res => res.json())
    .then(data => {
        L.geoJSON(data, { style: { color: "#8b949e", weight: 1.5, fillOpacity: 0.02, dashArray: "5, 10" } }).addTo(map);
    });

// 7. ปุ่มควบคุม Layer
const overlays = {
    "<span style='color:#58a6ff'>🚆 ระบบขนส่ง</span>": transportGroup,
    "<span style='color:#3fb950'>🍲 แหล่งอาหาร</span>": foodGroup,
    "<span style='color:#f85149'>⚠️ ภัยพิบัติ/จุดรวมพล</span>": disasterGroup
};
L.control.layers(null, overlays, { collapsed: false }).addTo(map);

// แสดงทุกอย่างในตอนเริ่มต้น
transportGroup.addTo(map);
foodGroup.addTo(map);
disasterGroup.addTo(map);