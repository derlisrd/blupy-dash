import useDrawerMenu from "@/hooks/useDrawerMenu";
import { solicitudesDispositivosQuery } from "@/hooks/solicitudesDispositivos";
import { useQuery } from "@tanstack/react-query";

import { Badge, Drawer, Box, Toolbar, Stack, IconButton, Tooltip } from "@mui/material";
import { Link, NavigateOptions, Outlet, To, useNavigate } from "react-router-dom";
import MenuNavList from "./MenuNavList";
import Icon from "@/components/ui/icon";

function AuthMenuLayout() {
  const navigate = useNavigate();
  const { isOpenMenu, toggleMenu, isOpenMobileMenu, toggleMobileMenu, DRAWER_WIDTH } = useDrawerMenu();
  const { data: pendientes, isError } = useQuery({
    ...solicitudesDispositivosQuery,
    select: (respuesta) => respuesta.results.length,
    refetchInterval: 30_000,
  });
  const avisoDispositivos = pendientes === undefined
    ? (isError ? "No se pudieron consultar las solicitudes de dispositivos" : "Solicitudes de dispositivos")
    : pendientes === 1 ? "1 solicitud de dispositivo pendiente" : `${pendientes} solicitudes de dispositivos pendientes`;

  const out = () => navigate("/logout");

  const margin_left = isOpenMenu ? `${DRAWER_WIDTH}px` : "0";
  const width_main = isOpenMenu ? `calc(100% - ${DRAWER_WIDTH}px)` : "100%";

  const navegar = (to: To, isMobile: boolean, options?: NavigateOptions) => {
    navigate(to, options);
    isMobile && toggleMobileMenu();
  };

  const topBar = (
    <Toolbar
      component="header"
      sx={{
        position: "fixed",
        display: "flex",
        width: "100%",
        backdropFilter: "blur(5px)",
        zIndex: 1100,
        alignItems: "center",
        boxShadow: 0,
        borderRadius: 0,
        backgroundColor: "primary.darker",
      }}
    >
      <Stack justifyContent="space-between" flexDirection="row" width="100%" alignItems="center">
        <IconButton onClick={toggleMobileMenu} sx={{ minWidth: "48px", display: { xs: "block", md: "none" } }}>
          <Icon>menu-2</Icon>
        </IconButton>
        <IconButton onClick={toggleMenu} sx={{ minWidth: "50px", marginLeft: margin_left, display: { xs: "none", md: "block", transition: "all 0.2s" } }}>
          <Icon>menu-2</Icon>
        </IconButton>
        <Stack flexDirection="row">
          <Tooltip title={avisoDispositivos}>
            <IconButton component={Link} to="/notificaciones/dispositivos" aria-label={avisoDispositivos}
              sx={{ color: "primary.contrastText" }}>
              <Badge color="error" badgeContent={pendientes ?? 0} invisible={!pendientes}>
                <Icon>bell</Icon>
              </Badge>
            </IconButton>
          </Tooltip>
          <Tooltip title="Cerrar sesión">
            <IconButton onClick={out}>
              <Icon>door-exit</Icon>
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Toolbar>
  );

  return (
    <Box sx={{ display: "flex", bgcolor: "primary.light", minHeight: "100vh", position: "fixed", top: 0, right: 0, width: "100%" }}>
      <Drawer
        variant="persistent"
        open={isOpenMenu}
        onClose={toggleMenu}
        sx={{
          display: { xs: "none", md: "block" },

          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            backgroundColor: "primary.darker",
            width: DRAWER_WIDTH,
            borderRight: "1px solid primary.light",
          },
        }}
      >
        <MenuNavList navegar={navegar} />
      </Drawer>
      <Drawer
        variant="temporary"
        closeAfterTransition
        open={isOpenMobileMenu}
        onClose={toggleMobileMenu}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { bosmizing: "border-box", width: DRAWER_WIDTH, bgcolor: "primary.darker" },
        }}
      >
        <MenuNavList navegar={navegar} isMobile />
      </Drawer>

      {topBar}
      <Box
        sx={{
          paddingTop: "64px",
          paddingLeft: 0,
          paddingRight: 0,
          width: { xs: "100%", md: width_main },
          marginLeft: { xs: 0, md: margin_left },
          transition: "all 0.2s",
          bgcolor: "background.default",
          borderRadius: 0,
          position: "relative",
          overflow: "auto",
          flexGrow: 1,
          height: "100vh",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}

export default AuthMenuLayout;
