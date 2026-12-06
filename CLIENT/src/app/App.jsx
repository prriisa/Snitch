import { Provider } from "react-redux"
import AppRoutes from "./router/Approutes"
import { store } from "./store"

const App = () => (
  <Provider store={store}>
    <AppRoutes />
  </Provider>
)

export default App
