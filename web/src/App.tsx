import { RouterProvider } from '@tanstack/react-router';
import { router } from './router';

// componente raiz de la aplicacion que provee el enrutador tipado tanstack router
export default function App() {
  return <RouterProvider router={router} />;
}
