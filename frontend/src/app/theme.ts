import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import { createTheme } from '@mui/material/styles'
import { colors, radius, shadows, transitions } from '@/shared/styles/tokens.ts'

const rem = (px: number) => `${px / 16}rem`

export const theme = createTheme({
  palette: {
    primary: { main: colors.primary, contrastText: colors.onPrimary },
    secondary: { main: colors.secondary, contrastText: colors.onPrimary },
    error: { main: colors.error },
    text: { primary: colors.text, secondary: colors.textSecondary },
    background: { default: colors.bg, paper: colors.surface },
    divider: colors.border,
  },
  typography: {
    fontFamily: '"Inter", Helvetica, Arial, sans-serif',
    h1: { fontSize: rem(36), fontWeight: 700, letterSpacing: '-1px', lineHeight: 1.15 },
    h2: { fontSize: rem(24), fontWeight: 600, lineHeight: 1.3 },
    h3: { fontSize: rem(20), fontWeight: 600, lineHeight: 1.35 },
    body1: { fontSize: rem(15), fontWeight: 400, lineHeight: 1.6 },
    body2: { fontSize: rem(13), fontWeight: 400, lineHeight: 1.5 },
    caption: { fontSize: rem(12), fontWeight: 400, lineHeight: 1.5 },
    button: { fontSize: rem(15), fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: radius.input },
  components: {
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { boxShadow: shadows.base } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          transition: transitions.normal,
          '&.Mui-focusVisible': { boxShadow: shadows.focusRing },
          variants: [
            {
              props: ({ ownerState }) => ownerState.variant !== 'text',
              style: {
                boxShadow: shadows.base,
                '&:hover': { boxShadow: shadows.hover },
                '&.Mui-disabled': { boxShadow: 'none' },
              },
            },
            {
              props: { variant: 'contained', color: 'primary' },
              style: {
                height: 46,
                padding: '0 25px',
                borderRadius: radius.pill,
                backgroundColor: colors.accent,
                color: colors.primary,
                '&:hover': {
                  backgroundColor: colors.secondary,
                  color: colors.onPrimary,
                  boxShadow: shadows.hover,
                },
              },
            },
            {
              props: { variant: 'outlined' },
              style: {
                height: 44,
                padding: '0 20px',
                borderRadius: radius.card,
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
                '&:hover': { backgroundColor: colors.tableHover, borderColor: colors.borderInput },
              },
            },
            {
              props: { variant: 'contained', color: 'error' },
              style: { height: 46, padding: '0 25px', borderRadius: radius.pill },
            },
          ],
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: radius.input,
          transition: transitions.normal,
          '&.Mui-focusVisible': { boxShadow: shadows.focusRing },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surface,
          borderRadius: radius.input,
          boxShadow: shadows.base,
          fontSize: rem(15),
          color: colors.text,
          transition: transitions.normal,
          '&:hover:not(.Mui-disabled):not(.Mui-focused) .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.textSecondary,
          },
          '&.Mui-focused': { boxShadow: shadows.focusRing },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.secondary,
            borderWidth: 1,
          },
        },
        input: {
          height: 22,
          padding: '12px 14px',
          '&::placeholder': { color: colors.placeholder, opacity: 1 },
        },
        notchedOutline: { borderColor: colors.borderInput },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        outlined: {
          '&:not(.MuiInputLabel-shrink)': { transform: 'translate(14px, 12px) scale(1)' },
          '&.Mui-focused': { color: colors.secondary },
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          borderRadius: radius.card,
          boxShadow: shadows.base,
          overflowX: 'auto',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: 16,
          fontSize: rem(15),
          color: colors.text,
          borderBottom: `1px solid ${colors.border}`,
        },
        head: {
          padding: '17px 16px',
          backgroundColor: colors.tableHead,
          fontWeight: 600,
          whiteSpace: 'nowrap',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: transitions.fast,
          '&:last-child > td': { borderBottom: 0 },
          '.MuiTableBody-root > &:hover': { backgroundColor: colors.tableHover },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: radius.container, boxShadow: shadows.hover },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          '& .MuiButton-root': { height: 44, padding: '0 20px', borderRadius: radius.card },
        },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: radius.card } },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { borderRadius: radius.input, boxShadow: shadows.hover },
      },
    },
  },
})
