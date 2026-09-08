import { useAuth } from '../context/AuthContext';
import StudentBoard from './student/StudentBoard';
import ClientBoard from './client/ClientBoard';

export default function MyBoard() {
  const { user } = useAuth();
  return user?.role === 'freelancer' ? <StudentBoard /> : <ClientBoard />;
}
