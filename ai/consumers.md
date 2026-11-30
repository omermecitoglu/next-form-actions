# Consumers

- `@omer-x/tailwind-ui-kit` (`BaseForm`, `BaseFormField`, `ServerSideError` in `src/components/form/`) renders the state returned by form actions. It imports `FormAction`, `FormActionState`, `FieldError` and `FormMessage` from this package type-only.
- Any change to those exported types is a contract change for the kit: coordinate it on the kit's issue tracker (e.g. omermecitoglu/tailwind-ui-kit#10) rather than designing it in only one repository.
- The overseer's apps (e.g. cashier-app, mgmt-panel) use `defineFormAction` / `displayMessage` directly and are migrated by hand; there is no compatibility adapter.
