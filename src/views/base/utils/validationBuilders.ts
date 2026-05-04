export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

export interface ValidationOptions {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  customMessage?: string;
}

export class Validator {
  // التحقق من النصوص
  static validateText(value: string, options: ValidationOptions = {}): ValidationResult {
    const {
      required = false,
      minLength = 0,
      maxLength = Infinity,
      pattern,
      customMessage
    } = options;

    // التحقق من الحقول المطلوبة
    if (required && (!value || value.trim().length === 0)) {
      return {
        isValid: false,
        message: customMessage || 'هذا الحقل مطلوب'
      };
    }

    // إذا كان القيمة فارغة وليس مطلوبًا
    if (!value || value.trim().length === 0) {
      return { isValid: true };
    }

    // التحقق من الطول الأدنى
    if (value.length < minLength) {
      return {
        isValid: false,
        message: customMessage || `يجب أن يكون النص ${minLength} أحرف على الأقل`
      };
    }

    // التحقق من الطول الأقصى
    if (value.length > maxLength) {
      return {
        isValid: false,
        message: customMessage || `يجب أن يكون النص ${maxLength} أحرف كحد أقصى`
      };
    }

    // التحقق من النمط (Pattern)
    if (pattern && !pattern.test(value)) {
      return {
        isValid: false,
        message: customMessage || 'صيغة النص غير صحيحة'
      };
    }

    return { isValid: true };
  }

  // التحقق من الأرقام
  static validateNumber(value: string | number, options: ValidationOptions = {}): ValidationResult {
    const {
      required = false,
      min = -Infinity,
      max = Infinity,
      customMessage
    } = options;

    // التحقق من الحقول المطلوبة
    if (required && (value === '' || value === null || value === undefined)) {
      return {
        isValid: false,
        message: customMessage || 'هذا الحقل مطلوب'
      };
    }

    // إذا كان القيمة فارغة وليس مطلوبًا
    if (value === '' || value === null || value === undefined) {
      return { isValid: true };
    }

    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    // التحقق من صحة الرقم
    if (isNaN(numValue)) {
      return {
        isValid: false,
        message: customMessage || 'يجب إدخال رقم صحيح'
      };
    }

    // التحقق من القيمة الدنيا
    if (numValue < min) {
      return {
        isValid: false,
        message: customMessage || `القيمة يجب أن تكون ${min} أو أكثر`
      };
    }

    // التحقق من القيمة العليا
    if (numValue > max) {
      return {
        isValid: false,
        message: customMessage || `القيمة يجب أن تكون ${max} أو أقل`
      };
    }

    return { isValid: true };
  }

  // التحقق من الأسعار
  static validatePrice(value: string | number, options: ValidationOptions = {}): ValidationResult {
    const {
      required = false,
      min = 0,
      max = Infinity,
      customMessage
    } = options;

    // استخدام التحقق من الأرقام مع تعديل الرسائل
    const result = this.validateNumber(value, { required, min, max });

    if (!result.isValid && !customMessage) {
      if (result.message?.includes('مطلوب')) {
        result.message = 'السعر مطلوب';
      } else if (result.message?.includes('رقم صحيح')) {
        result.message = 'يجب إدخال سعر صحيح';
      } else if (result.message?.includes('أو أكثر')) {
        result.message = min === 0 ? 'السعر يجب أن يكون صفر أو أكثر' : `السعر يجب أن يكون ${min} أو أكثر`;
      }
    }

    return result;
  }

  // التحقق من التواريخ
  static validateDate(value: string, options: ValidationOptions = {}): ValidationResult {
    const {
      required = false,
      customMessage
    } = options;

    // التحقق من الحقول المطلوبة
    if (required && (!value || value.trim().length === 0)) {
      return {
        isValid: false,
        message: customMessage || 'التاريخ مطلوب'
      };
    }

    // إذا كان القيمة فارغة وليس مطلوبًا
    if (!value || value.trim().length === 0) {
      return { isValid: true };
    }

    // التحقق من صحة التاريخ
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return {
        isValid: false,
        message: customMessage || 'صيغة التاريخ غير صحيحة'
      };
    }

    return { isValid: true };
  }

  // التحقق من البريد الإلكتروني
  static validateEmail(value: string, options: ValidationOptions = {}): ValidationResult {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return this.validateText(value, {
      ...options,
      pattern: emailPattern,
      customMessage: options.customMessage || 'صيغة البريد الإلكتروني غير صحيحة'
    });
  }

  // التحقق من رقم الهاتف (أرقام فقط)
  static validatePhone(value: string, options: ValidationOptions = {}): ValidationResult {
    const phonePattern = /^[0-9+\-\s()]+$/;
    return this.validateText(value, {
      ...options,
      pattern: phonePattern,
      minLength: options.minLength || 10,
      customMessage: options.customMessage || 'رقم الهاتف غير صحيح'
    });
  }

  // التحقق من كلمة المرور
  static validatePassword(value: string, options: ValidationOptions = {}): ValidationResult {
    const {
      required = true,
      minLength = 8,
      customMessage
    } = options;

    // التحقق الأساسي من النص
    const textResult = this.validateText(value, { required, minLength });
    if (!textResult.isValid) {
      return {
        isValid: false,
        message: customMessage || `كلمة المرور يجب أن تكون ${minLength} أحرف على الأقل`
      };
    }

    // التحقق من قوة كلمة المرور (اختياري)
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumbers = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    const strengthChecks = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar];
    const strength = strengthChecks.filter(Boolean).length;

    if (strength < 2) {
      return {
        isValid: false,
        message: customMessage || 'كلمة المرور يجب أن تحتوي على أحرف كبيرة وصغيرة وأرقام'
      };
    }

    return { isValid: true };
  }

  // التحقق من مجموعة من الحقول
  static validateForm(formData: Record<string, any>, rules: Record<string, ValidationOptions>): Record<string, ValidationResult> {
    const results: Record<string, ValidationResult> = {};

    for (const [field, value] of Object.entries(formData)) {
      const rule = rules[field];
      if (!rule) continue;

      // تحديد نوع التحقق بناءً على اسم الحقل أو خصائص القاعدة
      if (field.includes('email')) {
        results[field] = this.validateEmail(value, rule);
      } else if (field.includes('phone')) {
        results[field] = this.validatePhone(value, rule);
      } else if (field.includes('password')) {
        results[field] = this.validatePassword(value, rule);
      } else if (field.includes('price') || field.includes('amount')) {
        results[field] = this.validatePrice(value, rule);
      } else if (field.includes('date')) {
        results[field] = this.validateDate(value, rule);
      } else if (typeof value === 'number' || !isNaN(Number(value))) {
        results[field] = this.validateNumber(value, rule);
      } else {
        results[field] = this.validateText(value, rule);
      }
    }

    return results;
  }

  // التحقق من صحة النموذج بالكامل
  static isFormValid(validationResults: Record<string, ValidationResult>): boolean {
    return Object.values(validationResults).every(result => result.isValid);
  }

  // الحصول على جميع رسائل الخطأ
  static getErrorMessages(validationResults: Record<string, ValidationResult>): string[] {
    return Object.values(validationResults)
      .filter(result => !result.isValid)
      .map(result => result.message!)
      .filter(Boolean);
  }
}