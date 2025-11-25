const { createApp } = Vue;

class Organization {
    constructor(id, name, director, phone, address) {
        this.id = id;
        this.name = name;
        this.director = director;
        this.phone = phone;
        this.address = address;
    }

    getFullAddress() {
        return `г. ${this.address.city}, ул. ${this.address.street}, д. ${this.address.house}`;
    }

    static createFromForm(formData, id = null) {
        return new Organization(
            id || Date.now(),
            formData.name,
            formData.director,
            formData.phone,
            {
                city: formData.city,
                street: formData.street,
                house: formData.house
            }
        );
    }
}

const OrganizationService = {
    data: [
        new Organization(1, 'ООО "Вектор"', 'Иванов И. И', '+7 000 123 4567', { city: 'Москва', street: 'Ленина', house: '1' }),
        new Organization(2, 'ИП Сидоров С. С.', 'Сидоров С.С.', '+7 000 56 7899', { city: 'Санкт-Петербург', street: 'Невский проспект', house: '2' }),
        new Organization(3, 'ООО "Компания 3"', 'Петров А. А.', '+7 111 222 33 44', { city: 'Самара', street: 'Тульская', house: '3' }),
        new Organization(4, 'ООО "Компания 4"', 'Сидоров А. В.', '+7 000 111 11 11', { city: 'Сочи', street: 'Морская', house: '4' }),
        new Organization(5, 'ООО "Компания 5"', 'Фамильев И. O.', '+7 000 111 22 33', { city: 'Москва', street: 'Московская', house: '5' }),
        new Organization(6, 'ИП "Компания 6"', 'Геральт из Ривии', '+7 888 888 88 88', { city: 'Каэрморхен', street: 'Первая', house: '1' })
    ],

    getAll() {
        return [...this.data];
    },

    findById(id) {
        return this.data.find(org => org.id === id);
    },

    save(organization) {
        const index = this.data.findIndex(org => org.id === organization.id);
        if (index !== -1) {
            this.data[index] = organization;
        } else {
            this.data.push(organization);
        }
        return organization;
    },

    delete(id) {
        this.data = this.data.filter(org => org.id !== id);
    },

    searchByDirector(name) {
        if (!name) return this.data;
        const term = name.toLowerCase();
        return this.data.filter(org => org.director.toLowerCase().includes(term));
    }
};

const TableUtils = {
    paginate(items, page, size) {
        const start = (page - 1) * size;
        return items.slice(start, start + size);
    },

    totalPages(items, size) {
        return Math.ceil(items.length / size);
    },

    sort(items, field, direction) {
        if (!field) return items;
        
        return [...items].sort((a, b) => {
            const aVal = a[field];
            const bVal = b[field];
            
            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            }
            return 0;
        });
    }
};

const OrganizationsTable = {
    props: ['organizations', 'sortField', 'sortDirection', 'currentPage', 'totalPages'],
    emits: ['sort', 'edit', 'delete', 'page-change'],
    methods: {
        handleSort(field) {
            this.$emit('sort', field);
        },
        handleEdit(org) {
            this.$emit('edit', org);
        },
        handleDelete(id, event) {
            event.stopPropagation();
            this.$emit('delete', id);
        },
        getSortClass(field) {
            return this.sortField === field ? `sorted-${this.sortDirection}` : '';
        }
    },
    template: `
        <div>
            <div class="table-container">
                <table class="organizations-table">
                    <thead>
                        <tr>
                            <th :class="getSortClass('name')" @click="handleSort('name')">Название</th>
                            <th :class="getSortClass('director')" @click="handleSort('director')">ФИО директора</th>
                            <th>Телефон</th>
                            <th>Адрес</th>
                            <th class="actions-column"></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="org in organizations" :key="org.id" @click="handleEdit(org)">
                            <td>{{ org.name }}</td>
                            <td>{{ org.director }}</td>
                            <td>{{ org.phone }}</td>
                            <td>{{ org.getFullAddress() }}</td>
                            <td class="actions-column">
                                <button class="delete-btn" @click="handleDelete(org.id, $event)">×</button>
                            </td>
                        </tr>
                        <tr v-if="organizations.length === 0">
                            <td colspan="5" class="no-data">Организации не найдены</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="pagination">
                <button @click="$emit('page-change', currentPage - 1)" :disabled="currentPage === 1" class="btn btn-secondary">
                    Назад
                </button>
                <span class="page-info">Страница {{ currentPage }} из {{ totalPages }}</span>
                <button @click="$emit('page-change', currentPage + 1)" :disabled="currentPage === totalPages" class="btn btn-secondary">
                    Вперед
                </button>
            </div>
        </div>
    `
};

const OrganizationModal = {
    props: ['show', 'organization'],
    emits: ['hide', 'save'],
    data() {
        return {
            form: this.getEmptyForm(),
            labels: {
                name: 'Название организации',
                director: 'ФИО директора', 
                phone: 'Номер телефона',
                city: 'Город',
                street: 'Улица',
                house: 'Дом'
            }
        };
    },
    computed: {
        isEditing() {
            return !!this.organization;
        },
        isValid() {
            return Object.values(this.form).every(value => value.trim());
        }
    },
    watch: {
        organization: {
            handler(org) {
                this.form = org ? this.formFromOrganization(org) : this.getEmptyForm();
            },
            immediate: true
        }
    },
    methods: {
        getEmptyForm() {
            return { name: '', director: '', phone: '', city: '', street: '', house: '' };
        },
        formFromOrganization(org) {
            return {
                name: org.name,
                director: org.director,
                phone: org.phone,
                city: org.address.city,
                street: org.address.street,
                house: org.address.house
            };
        },
        submit() {
            if (this.isValid) {
                this.$emit('save', this.form);
                this.form = this.getEmptyForm();
            }
        },
        cancel() {
            this.$emit('hide');
        }
    },
    template: `
        <div v-if="show" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>{{ isEditing ? 'Редактировать' : 'Добавить' }} организацию</h2>
                    <span class="close" @click="cancel">&times;</span>
                </div>
                <div class="modal-body">
                    <div class="form-group" v-for="field in ['name', 'director', 'phone']" :key="field">
                        <label :for="field">{{ labels[field] }}:</label>
                        <input :type="field === 'phone' ? 'tel' : 'text'" :id="field" v-model="form[field]" required>
                    </div>
                    <div class="address-group">
                        <h3>Адрес:</h3>
                        <div class="form-group" v-for="field in ['city', 'street', 'house']" :key="field">
                            <label :for="field">{{ labels[field] }}:</label>
                            <input type="text" :id="field" v-model="form[field]" required>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button @click="cancel" class="btn btn-secondary">Отмена</button>
                    <button @click="submit" :disabled="!isValid" class="btn btn-primary">OK</button>
                </div>
            </div>
        </div>
    `
};

createApp({
    components: { OrganizationsTable, OrganizationModal },
    
    data() {
        return {
            currentPage: 1,
            pageSize: 5,
            sortField: null,
            sortDirection: 'asc',
            searchTerm: '',
            showModal: false,
            editingOrg: null
        };
    },
    
    computed: {
        filteredOrgs() {
            const searched = OrganizationService.searchByDirector(this.searchTerm);
            return TableUtils.sort(searched, this.sortField, this.sortDirection);
        },
        
        displayedOrgs() {
            return TableUtils.paginate(this.filteredOrgs, this.currentPage, this.pageSize);
        },
        
        totalPages() {
            return TableUtils.totalPages(this.filteredOrgs, this.pageSize);
        }
    },
    
    methods: {
        handleSort(field) {
            if (this.sortField === field) {
                this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                this.sortField = field;
                this.sortDirection = 'asc';
            }
        },
        
        showAddModal() {
            this.editingOrg = null;
            this.showModal = true;
        },
        
        showEditModal(org) {
            this.editingOrg = org;
            this.showModal = true;
        },
        
        hideModal() {
            this.showModal = false;
            this.editingOrg = null;
        },
        
        saveOrganization(formData) {
            const org = Organization.createFromForm(formData, this.editingOrg?.id);
            OrganizationService.save(org);
            this.adjustPagination();
            this.hideModal();
        },
        
        deleteOrganization(id) {
            if (confirm('Вы уверены, что хотите удалить эту организацию?')) {
                OrganizationService.delete(id);
                this.adjustPagination();
            }
        },
        
        adjustPagination() {
            if (this.displayedOrgs.length === 0 && this.currentPage > 1) {
                this.currentPage--;
            }
        },
        
        changePage(newPage) {
            if (newPage >= 1 && newPage <= this.totalPages) {
                this.currentPage = newPage;
            }
        }
    },
    
    template: `
        <div class="container">
            <header class="header">
                <h1>Справочник организаций</h1>
            </header>
            
            <main class="main">
                <div class="controls">
                    <input type="text" class="search-input" placeholder="Найти по ФИО..." v-model="searchTerm">
                    <button @click="showAddModal" class="btn btn-primary">Добавить</button>
                </div>
                
                <OrganizationsTable
                    :organizations="displayedOrgs"
                    :sort-field="sortField"
                    :sort-direction="sortDirection"
                    :current-page="currentPage"
                    :total-pages="totalPages"
                    @sort="handleSort"
                    @edit="showEditModal"
                    @delete="deleteOrganization"
                    @page-change="changePage"
                />
            </main>
        </div>

        <OrganizationModal
            :show="showModal"
            :organization="editingOrg"
            @hide="hideModal"
            @save="saveOrganization"
        />
    `
}).mount('#app');