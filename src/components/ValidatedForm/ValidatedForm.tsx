import React from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import "./ValidatedForm.css";

/**
 * Схема валидации (yup)
 */
const schema = yup
  .object({
    name: yup.string().required("Имя обязательно").min(2, "Минимум 2 символа"),
    email: yup.string().required("Email обязателен").email("Некорректный email"),
    password: yup.string().required("Пароль обязателен").min(6, "Минимум 6 символов"),
    confirmPassword: yup
      .string()
      .required("Подтвердите пароль")
      .oneOf([yup.ref("password")], "Пароли должны совпадать"),
    age: yup
      .number()
      .typeError("Возраст должен быть числом")
      .required("Возраст обязателен")
      .min(18, "Возраст должен быть не менее 18"),
    role: yup.mixed<"user" | "admin">().oneOf(["user", "admin"] as const).required("Выберите роль"),
    adminCode: yup.string().when("role", {
      is: "admin",
      then: (s) => s.required("Требуется код администратора").min(4, "Код минимум 4 символа"),
      otherwise: (s) => s.notRequired(),
    }),
    tags: yup
      .array()
      .of(yup.string().min(2, "Тег минимум 2 символа"))
      .max(5, "Максимум 5 тегов")
      .default([]),
  })
  .required();

type FormValues = yup.InferType<typeof schema>;

const ValidatedForm: React.FC = () => {
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      age: 18,
      role: "user",
      adminCode: "",
      tags: [],
    },
  });

  const role = watch("role");

  const onSubmit = async (data: FormValues) => {
    try {
      // имитация отправки
      await new Promise((res) => setTimeout(res, 700));
      console.log("Validated form data:", data);
      alert("Форма успешно отправлена — см. консоль");
      reset(); // очистить форму если нужно
    } catch (err) {
      console.error("Submit error:", err);
      alert("Ошибка при отправке. Смотри консоль.");
    }
  };

  return (
    <div className="vf-container">
      <h2>Регистрация / Профиль</h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="vf-label">
          Имя
          <input className="vf-input" {...register("name")} />
          <div className="vf-error">{errors.name?.message}</div>
        </label>

        <label className="vf-label">
          Email
          <input className="vf-input" {...register("email")} />
          <div className="vf-error">{errors.email?.message}</div>
        </label>

        <label className="vf-label">
          Пароль
          <input type="password" className="vf-input" {...register("password")} />
          <div className="vf-error">{errors.password?.message}</div>
        </label>

        <label className="vf-label">
          Подтвердите пароль
          <input type="password" className="vf-input" {...register("confirmPassword")} />
          <div className="vf-error">{errors.confirmPassword?.message}</div>
        </label>

        <label className="vf-label">
          Возраст
          <input type="number" className="vf-input" {...register("age")} />
          <div className="vf-error">{errors.age?.message}</div>
        </label>

        <label className="vf-label">
          Роль
          <select className="vf-input" {...register("role")}>
            <option value="user">Пользователь</option>
            <option value="admin">Администратор</option>
          </select>
          <div className="vf-error">{errors.role?.message}</div>
        </label>

        {role === "admin" && (
          <label className="vf-label">
            Код администратора
            <input className="vf-input" {...register("adminCode")} />
            <div className="vf-error">{errors.adminCode?.message}</div>
          </label>
        )}

        <label className="vf-label">
          Теги (через запятую)
          <Controller
            control={control}
            name="tags"
            render={({ field: { value, onChange } }) => (
              <input
                className="vf-input"
                placeholder="например: react, ts, yup"
                value={Array.isArray(value) ? value.join(", ") : ""}
                onChange={(e) => {
                  const raw = e.target.value;
                  const arr = raw
                    .split(", ")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  onChange(arr);
                }}
              />
            )}
          />
          <div className="vf-error">{errors.tags?.message as any}</div>
        </label>

        <div style={{ marginTop: 12 }}>
          <button type="submit" disabled={isSubmitting} className="vf-button">
            {isSubmitting ? "Отправка..." : "Отправить"}
          </button>
          <button
            type="button"
            onClick={() => reset()}
            style={{ marginLeft: 8 }}
            className="vf-button vf-button-ghost"
          >
            Сбросить
          </button>
        </div>

        {isSubmitSuccessful && <div className="vf-success">Отправлено успешно!</div>}
      </form>
    </div>
  );
};

export default ValidatedForm;
