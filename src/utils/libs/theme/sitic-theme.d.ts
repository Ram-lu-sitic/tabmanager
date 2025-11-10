/**
 * Sitic Theme - TypeScript Declarations
 * Declaraciones de tipos para window.SiticTheme
 */

export interface SiticThemeConfig {
  scrollAmount: number
  scrollBehavior: 'auto' | 'smooth'
  closeOnOutsideClick: boolean
  closeOnEscape: boolean
  autoInit: boolean
  passwordStrength: {
    weak: { emoji: string; text: string }
    fair: { emoji: string; text: string }
    good: { emoji: string; text: string }
    strong: { emoji: string; text: string }
  }
}

export interface DropdownAPI {
  /**
   * Inicializa un dropdown manualmente
   */
  init(element: HTMLElement): void

  /**
   * Abre un dropdown
   */
  open(element: HTMLElement): void

  /**
   * Cierra un dropdown
   */
  close(element: HTMLElement): void

  /**
   * Alterna el estado (abre/cierra) de un dropdown
   */
  toggle(element: HTMLElement): void

  /**
   * Cierra todos los dropdowns abiertos
   */
  closeAll(): void
}

export interface TabsAPI {
  /**
   * Inicializa tabs manualmente
   */
  init(container: HTMLElement): void

  /**
   * Cambia a una tab específica
   */
  switchTo(container: HTMLElement, tabItem: HTMLElement): void

  /**
   * Cierra una tab
   */
  close(container: HTMLElement, tabItem: HTMLElement): void
}

export interface PasswordAPI {
  /**
   * Calcula la fuerza de una contraseña
   */
  calculateStrength(password: string): {
    level: 'weak' | 'fair' | 'good' | 'strong'
    text: string
    score: number
  }

  /**
   * Inicializa el indicador de fuerza de contraseña
   */
  initStrength(input: HTMLInputElement): void

  /**
   * Inicializa el toggle de visibilidad de contraseña
   */
  initToggle(): void
}

export interface TextareaAPI {
  /**
   * Inicializa el contador de caracteres de un textarea
   */
  init(textarea: HTMLTextAreaElement): void
}

export interface CheckboxAPI {
  /**
   * Inicializa checkboxes con estado indeterminado
   */
  init(): void
}

export interface FloatingLabelAPI {
  /**
   * Inicializa floating labels
   */
  init(): void
}

export interface UtilsAPI {
  /**
   * Emite un evento personalizado
   */
  emitEvent(element: HTMLElement, eventName: string, detail?: any): boolean

  /**
   * Obtiene una configuración de un elemento
   */
  getConfig(element: HTMLElement, key: string, defaultValue?: any): any
}

export interface SiticThemeAPI {
  /**
   * Versión de Sitic Theme
   */
  version: string

  /**
   * Configuración global
   */
  config: SiticThemeConfig

  /**
   * Inicializa todos los componentes
   */
  init(): void

  /**
   * API de Dropdowns
   */
  dropdown: DropdownAPI

  /**
   * API de Tabs
   */
  tabs: TabsAPI

  /**
   * API de Password
   */
  password: PasswordAPI

  /**
   * API de Textarea
   */
  textarea: TextareaAPI

  /**
   * API de Checkbox
   */
  checkbox: CheckboxAPI

  /**
   * API de Floating Label
   */
  floatingLabel: FloatingLabelAPI

  /**
   * Utilidades
   */
  utils: UtilsAPI
}

// Event Details Types
export interface SiticDropdownEventDetail {
  dropdown: HTMLElement
}

export interface SiticTabsEventDetail {
  container: HTMLElement
  tabItem: HTMLElement
  targetTab: string
  targetContent: HTMLElement
}

export interface SiticPasswordEventDetail {
  input: HTMLInputElement
  strength: 'weak' | 'fair' | 'good' | 'strong'
  score: number
  text: string
  password: string
  visible?: boolean
  button?: HTMLButtonElement
}

export interface SiticTextareaEventDetail {
  textarea: HTMLTextAreaElement
  currentLength: number
  maxLength: number
}

export interface SiticCheckboxEventDetail {
  checkbox: HTMLInputElement
  checked: boolean
  indeterminate: boolean
}

export interface SiticFloatingLabelEventDetail {
  input: HTMLInputElement | HTMLSelectElement
  value: string
  hasValue: boolean
}

// Custom Event Types
export interface SiticDropdownEvent extends CustomEvent {
  detail: SiticDropdownEventDetail
}

export interface SiticTabsEvent extends CustomEvent {
  detail: SiticTabsEventDetail
}

export interface SiticPasswordEvent extends CustomEvent {
  detail: SiticPasswordEventDetail
}

export interface SiticTextareaEvent extends CustomEvent {
  detail: SiticTextareaEventDetail
}

export interface SiticCheckboxEvent extends CustomEvent {
  detail: SiticCheckboxEventDetail
}

export interface SiticFloatingLabelEvent extends CustomEvent {
  detail: SiticFloatingLabelEventDetail
}

// Extend Window interface
declare global {
  interface Window {
    SiticTheme: SiticThemeAPI
  }

  interface WindowEventMap {
    // Dropdown events
    'sitic:dropdown:init': SiticDropdownEvent
    'sitic:dropdown:beforeOpen': SiticDropdownEvent
    'sitic:dropdown:afterOpen': SiticDropdownEvent
    'sitic:dropdown:beforeClose': SiticDropdownEvent
    'sitic:dropdown:afterClose': SiticDropdownEvent
    'sitic:dropdown:itemClick': CustomEvent<{ item: HTMLElement; dropdown: HTMLElement }>

    // Tabs events
    'sitic:tabs:init': SiticTabsEvent
    'sitic:tabs:beforeChange': SiticTabsEvent
    'sitic:tabs:afterChange': SiticTabsEvent
    'sitic:tabs:beforeClose': SiticTabsEvent
    'sitic:tabs:afterClose': SiticTabsEvent

    // Password events
    'sitic:password:init': SiticPasswordEvent
    'sitic:password:strengthChange': SiticPasswordEvent
    'sitic:password:toggle': SiticPasswordEvent

    // Textarea events
    'sitic:textarea:init': SiticTextareaEvent
    'sitic:textarea:update': SiticTextareaEvent

    // Checkbox events
    'sitic:checkbox:change': SiticCheckboxEvent

    // Floating Label events
    'sitic:floatingLabel:init': SiticFloatingLabelEvent
    'sitic:floatingLabel:change': SiticFloatingLabelEvent
  }
}
