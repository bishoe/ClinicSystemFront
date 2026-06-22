import React from 'react'
import {
  CAvatar,
  CBadge,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import {
  cilBell,
  cilCreditCard,
  cilCommentSquare,
  cilEnvelopeOpen,
  cilFile,
  cilLockLocked,
  cilSettings,
  cilTask,
  cilUser,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import avatar8 from './../../assets/images/avatars/8.jpg'
  import { useNavigate } from 'react-router-dom' // ✅
 
const AppHeaderDropdown: React.FC = () => {
   const navigate = useNavigate(); // ✅
 
  // function getCookie(name: string): string | null {
  //   const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  //   return match ? decodeURIComponent(match[2]) : null;
  // }

  // const token = getCookie("access_token") || localStorage.getItem("token");
  // const cleanToken = token?.startsWith("Bearer ") ? token.replace("Bearer ", "") : token;
  // const decodedToken = cleanToken ? parseJwt(cleanToken) : null;
  // const userId = decodedToken?.userId ? parseInt(decodedToken.userId) : null;
  // const currentUser = data?.allUsers?.find((u: any) => u.userID === userId);
   // ✅ دالة تسجيل الخروج
  const handleLogout = async () => {
    // امسح الصلاحيات من الـ store
 
    // امسح الـ localStorage
    localStorage.clear();

    // امسح الـ cookies
    document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    document.cookie = "refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    document.cookie = "user_data=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";

    // روح login
    navigate('/base/LoginPage');
  };

  return (
    <CDropdown variant="nav-item" placement="bottom-end">
      <CDropdownToggle className="py-0 pe-0" caret={false}>
        <CAvatar src={avatar8} size="md" />
      </CDropdownToggle>
      <CDropdownMenu className="pt-0">

        {/* ✅ اسم اليوزر */}
        {/* <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">
          {currentUser?.username || 'المستخدم'}
        </CDropdownHeader>
<CDropdownHeader className="bg-body-secondary fw-semibold mb-2">
          {currentUser?.branchName || 'الفرع'}
        </CDropdownHeader> */}
            
        <CDropdownDivider />

         <CDropdownItem onClick={handleLogout} className="text-danger" style={{ cursor: 'pointer' }}>
          <CIcon icon={cilLockLocked} className="me-2" />
          تسجيل الخروج
        </CDropdownItem>

      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown