import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import HomeRedirect from '@/features/auth/components/HomeRedirect.tsx'
import RequireAuth from '@/features/auth/components/RequireAuth.tsx'
import RoleSwitch from '@/features/auth/components/RoleSwitch.tsx'
import LoginPage from '@/features/auth/pages/LoginPage.tsx'
import { paths } from '@/shared/config/paths.ts'
import NotFoundPage from '@/shared/pages/NotFoundPage.tsx'
import AppLayout from './layout/AppLayout.tsx'

const OrdersPage = lazy(() => import('@/features/orders/pages/OrdersPage.tsx'))
const OrderDetailsPage = lazy(() => import('@/features/orders/pages/OrderDetailsPage.tsx'))
const DriversPage = lazy(() => import('@/features/drivers/pages/DriversPage.tsx'))
const DriverProfilePage = lazy(() => import('@/features/drivers/pages/DriverProfilePage.tsx'))
const VehiclesPage = lazy(() => import('@/features/vehicles/pages/VehiclesPage.tsx'))
const VehicleProfilePage = lazy(() => import('@/features/vehicles/pages/VehicleProfilePage.tsx'))
const WeightsPage = lazy(() => import('@/features/weights/pages/WeightsPage.tsx'))
const DriverPanelPage = lazy(() => import('@/features/driver-panel/pages/DriverPanelPage.tsx'))
const DispatcherMapPage = lazy(() => import('@/features/map/pages/DispatcherMapPage.tsx'))
const DriverMapPage = lazy(() => import('@/features/map/pages/DriverMapPage.tsx'))

function AppRoutes() {
  return (
    <Routes>
      <Route path={paths.login} element={<LoginPage />} />

      <Route element={<RequireAuth />}>
        <Route path={paths.home} element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />

          <Route element={<RequireAuth role="DISPATCHER" />}>
            <Route path={paths.orders} element={<OrdersPage />} />
            <Route path={paths.orderDetails} element={<OrderDetailsPage />} />
            <Route path={paths.drivers} element={<DriversPage />} />
            <Route path={paths.driverDetails} element={<DriverProfilePage />} />
            <Route path={paths.vehicles} element={<VehiclesPage />} />
            <Route path={paths.vehicleDetails} element={<VehicleProfilePage />} />
            <Route path={paths.weights} element={<WeightsPage />} />
          </Route>

          <Route element={<RequireAuth role="DRIVER" />}>
            <Route path={paths.driverPanel} element={<DriverPanelPage />} />
          </Route>

          <Route
            path={paths.map}
            element={<RoleSwitch DISPATCHER={<DispatcherMapPage />} DRIVER={<DriverMapPage />} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default AppRoutes
