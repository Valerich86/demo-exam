import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import Loading from "../components/Loading";
import CustomButton from "../components/CustomButton";
import Headline from "../components/Headline";
import { AppItem } from "../components/AppItem";

export default function Admin() {
  const itemsPerPage = 6;
  const [paginatedApps, setPaginatedApps] = useState([]);
  const [apps, setApps] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState({ loginString: "", statusId: 0 });
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);
  const redirect = useNavigate();

  // Загрузка статусов
  const fetchStatuses = async () => {
    try {
      const response = await fetch("/api/application-statuses");
      const { statuses } = await response.json();
      setStatuses(statuses);
    } catch (error) {
      console.error(error);
    }
  };

  // Загрузка заявок
  const fetchApplications = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/applications`);
      const { apps } = await response.json();
      setApps(apps);
      applyFilterAndPagination(apps, filter, currentPage); // Применяем фильтры и пагинацию сразу
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Применение фильтров и пагинации
  const applyFilterAndPagination = (allApps, currentFilter, page = 1) => {
    let filtered = [...allApps];

    // Фильтрация по логину
    if (currentFilter.loginString.length > 2) {
      filtered = filtered.filter((app) =>
        app.user_login
          .toLowerCase()
          .includes(currentFilter.loginString.toLowerCase()),
      );
    }

    // Фильтрация по статусу
    if (currentFilter.statusId !== 0) {
      filtered = filtered.filter(
        (app) => app.status_id === currentFilter.statusId,
      );
    }

    // Расчёт общего количества страниц
    const newTotalPages = Math.ceil(filtered.length / itemsPerPage);
    setTotalPages(newTotalPages === 0 ? 1 : newTotalPages);

    // Пагинация
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginated = filtered.slice(startIndex, endIndex);

    setPaginatedApps(paginated);
    setCurrentPage(page);
  };

  // Перезапуск фильтрации при изменении фильтров
  useEffect(() => {
    applyFilterAndPagination(apps, filter, 1);
  }, [filter]);

  // Инициализация
  useEffect(() => {
    const role = localStorage.getItem("role");
    if (!role || role !== "admin") {
      redirect("/login");
      return;
    }
    fetchStatuses();
    fetchApplications();
  }, [refresh]);

  const handleFilterClear = () => {
    setFilter({ loginString: "", statusId: 0 });
    applyFilterAndPagination(apps, { loginString: "", statusId: 0 }, 1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      applyFilterAndPagination(apps, filter, newPage);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      handlePageChange(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      handlePageChange(currentPage - 1);
    }
  };

  return (
    <div className="container">
      <Helmet>
        <title>Административная панель | KorokNET</title>
      </Helmet>
      <Headline text={"Панель администратора"} bottom="10px" />
      <fieldset style={{width: "100%"}}>
        <label>Фильтры</label>
        <div className="filters">
          <div style={{ width: "200px" }}>
            <input
              value={filter.loginString}
              placeholder="По логину (от 3 символов)"
              onChange={(e) => setFilter({...filter, loginString: e.target.value})}
            />
          </div>
          <div style={{ width: "200px" }}>
            <select
              value={filter.statusId}
              onChange={(e) => setFilter({...filter, statusId: Number(e.target.value)})}
              style={{
                width: "100%",
                color: filter.statusId === 0 ? "gray" : "",
                fontSize: filter.statusId === 0 ? "12px" : "",
              }}
            >
              <option value={0}>Все статусы</option>
              {statuses.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <CustomButton
            text={"Сбросить"}
            onClick={handleFilterClear}
            color="danger"
            width="200px"
          />
        </div>
      </fieldset>

      {loading && <Loading />}

      {/* Сообщение об отсутствии заявок */}
      {apps.length === 0 && !loading && (
        <div
          style={{
            height: "50vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <p>Заявок пока нет...</p>
        </div>
      )}

      {/* Сообщение о результатах фильтрации */}
      {paginatedApps.length === 0 &&
        !loading &&
        (filter.loginString.length > 2 || filter.statusId !== 0) && (
          <div
            style={{
              height: "300px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <p>По заданным фильтрам заявок не найдено</p>
          </div>
        )}

      {/* Таблица с заявками */}
      {apps.length > 0 && paginatedApps.length > 0 && !loading && (
        <>
          <div className="table-container">
            <table className="applications-table">
              <thead>
                <tr>
                  <th style={{ textAlign: "center" }}>ID</th>
                  <th>Логин</th>
                  <th>Курс</th>
                  <th>Дата начала</th>
                  <th>Способ оплаты</th>
                  <th>Статус</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {paginatedApps.map((app) => (
                  <AppItem key={app.id} app={app} statuses={statuses} setRefresh={setRefresh}/>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Пагинация */}
      {totalPages > 1 && (
        <div className="pagination">
          <CustomButton
            text={"<"}
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            width="34px"
          />
          <p>стр.{currentPage} из {totalPages}</p>
          <CustomButton
            text={">"}
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            width="34px"
          />
        </div>
      )}
    </div>
  );
}

