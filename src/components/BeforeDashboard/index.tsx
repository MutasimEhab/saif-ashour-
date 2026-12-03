import React from 'react'

import './index.scss'

const BeforeDashboard: React.FC = () => (
  <div className="before-dashboard">
    <h2>إدارة منصة سيف شعبان عاشور</h2>
    <p>أضف المحتوى من الأقسام أدناه، ثم راجعه وانشره ليظهر على الموقع باللغتين.</p>
    <ul className="before-dashboard__instructions">
      <li><strong>الملف الشخصي والسيرة الذاتية:</strong> حدّث الاسم والمسمى والصورة وبيانات التواصل والخبرات.</li>
      <li><strong>محتوى الموقع:</strong> أضف المشاريع والإنجازات والموارد والمحاضرات والأسئلة الشائعة، ولا تنشر إلا المعلومات والصور المعتمدة.</li>
      <li><strong>صندوق الاستفسارات:</strong> راجع الرسائل الواردة وحدّث حالتها بعد المتابعة.</li>
    </ul>
    <p><a href="/ar" target="_blank" rel="noreferrer">افتح الموقع باللغة العربية</a> · <a href="/en" target="_blank" rel="noreferrer">Open the English website</a></p>
  </div>
)

export default BeforeDashboard
