# IT-VOCAB Flask Application
# Website học từ vựng tiếng Anh chuyên ngành CNTT

from flask import Flask, render_template, redirect, url_for, request, session, flash, jsonify
from datetime import datetime, date, timedelta
import json

app = Flask(__name__)
app.secret_key = 'itvocab_secret_key_change_in_production_2025'
app.config['SESSION_COOKIE_HTTPONLY'] = True

# cac bang database chua du lieu ao, se khong luu tru khi tat website vi chua imprort vao phpadmin

#database chu de
TOPICS = [
    {'id': 1, 'name': 'Programming',        'name_vi': 'Lập Trình',          'icon': 'fas fa-code',         'color': '#6C63FF', 'description_vi': 'Thuật toán, OOP, cú pháp và các khái niệm lập trình cốt lõi', 'word_count': 45, 'quiz_count': 15},
    {'id': 2, 'name': 'Database',           'name_vi': 'Cơ Sở Dữ Liệu',     'icon': 'fas fa-database',     'color': '#3ECFCF', 'description_vi': 'SQL, NoSQL, thiết kế schema và quản lý dữ liệu', 'word_count': 30, 'quiz_count': 10},
    {'id': 3, 'name': 'Networking',         'name_vi': 'Mạng Máy Tính',      'icon': 'fas fa-network-wired','color': '#FF6B6B', 'description_vi': 'TCP/IP, giao thức, định tuyến và bảo mật mạng', 'word_count': 35, 'quiz_count': 12},
    {'id': 4, 'name': 'Web Development',    'name_vi': 'Phát Triển Web',     'icon': 'fas fa-globe',        'color': '#FFB347', 'description_vi': 'HTML, CSS, JavaScript, REST API và kiến trúc web', 'word_count': 40, 'quiz_count': 14},
    {'id': 5, 'name': 'Artificial Intelligence', 'name_vi': 'Trí Tuệ Nhân Tạo', 'icon': 'fas fa-brain',   'color': '#A8E063', 'description_vi': 'Machine learning, deep learning, neural networks và AI', 'word_count': 38, 'quiz_count': 13},
    {'id': 6, 'name': 'Cybersecurity',      'name_vi': 'An Ninh Mạng',       'icon': 'fas fa-shield-alt',   'color': '#F64F59', 'description_vi': 'Mã hóa, xác thực, mối đe dọa và chống tấn công', 'word_count': 28, 'quiz_count': 9},
    {'id': 7, 'name': 'Operating System',   'name_vi': 'Hệ Điều Hành',      'icon': 'fas fa-server',       'color': '#43B89C', 'description_vi': 'Tiến trình, quản lý bộ nhớ, hệ thống tập tin', 'word_count': 32, 'quiz_count': 11},
    {'id': 8, 'name': 'Data Structure',     'name_vi': 'Cấu Trúc Dữ Liệu',  'icon': 'fas fa-sitemap',      'color': '#C850C0', 'description_vi': 'Mảng, cây, đồ thị, hash table và thuật toán', 'word_count': 36, 'quiz_count': 12},
    {'id': 9, 'name': 'Cloud Computing',    'name_vi': 'Điện Toán Đám Mây',  'icon': 'fas fa-cloud',        'color': '#4BC0C8', 'description_vi': 'AWS, Azure, GCP, microservices và DevOps', 'word_count': 25, 'quiz_count': 8},
    {'id': 10,'name': 'Software Engineering','name_vi': 'Kỹ Thuật Phần Mềm', 'icon': 'fas fa-cogs',         'color': '#F7971E', 'description_vi': 'SDLC, design patterns, agile và kiểm thử', 'word_count': 30, 'quiz_count': 10},
]

# database tu vung
VOCABULARY = {
    1: [  # Programming
        {'id': 1,  'word': 'Algorithm',     'pronunciation': '/ˈæl.ɡə.rɪ.ðəm/', 'word_type': 'noun',      'meaning_vi': 'Thuật toán',         'meaning_en': 'A step-by-step procedure for solving a problem', 'difficulty': 'easy',   'examples': [{'sentence_en': 'The sorting algorithm runs in O(n log n) time.', 'sentence_vi': 'Thuật toán sắp xếp chạy với độ phức tạp O(n log n).'}]},
        {'id': 2,  'word': 'Variable',      'pronunciation': '/ˈveər.i.ə.bəl/', 'word_type': 'noun',      'meaning_vi': 'Biến',               'meaning_en': 'A named storage location that can hold a value', 'difficulty': 'easy',   'examples': [{'sentence_en': 'Declare a variable to store user input.', 'sentence_vi': 'Khai báo một biến để lưu đầu vào của người dùng.'}]},
        {'id': 3,  'word': 'Function',      'pronunciation': '/ˈfʌŋk.ʃən/',     'word_type': 'noun',      'meaning_vi': 'Hàm',                'meaning_en': 'A reusable block of code that performs a specific task', 'difficulty': 'easy',   'examples': [{'sentence_en': 'This function returns the sum of two numbers.', 'sentence_vi': 'Hàm này trả về tổng của hai số.'}]},
        {'id': 4,  'word': 'Loop',          'pronunciation': '/luːp/',           'word_type': 'noun',      'meaning_vi': 'Vòng lặp',           'meaning_en': 'A programming construct that repeats a block of code', 'difficulty': 'easy',   'examples': [{'sentence_en': 'Use a for loop to iterate through all elements.', 'sentence_vi': 'Sử dụng vòng lặp for để duyệt qua tất cả các phần tử.'}]},
        {'id': 5,  'word': 'Recursion',     'pronunciation': '/rɪˈkɜː.ʒən/',    'word_type': 'noun',      'meaning_vi': 'Đệ quy',             'meaning_en': 'A technique where a function calls itself', 'difficulty': 'medium', 'examples': [{'sentence_en': 'Recursion can cause stack overflow if not handled.', 'sentence_vi': 'Đệ quy có thể gây tràn ngăn xếp nếu không xử lý đúng.'}]},
        {'id': 6,  'word': 'Debugging',     'pronunciation': '/diːˈbʌɡ.ɪŋ/',   'word_type': 'verb',      'meaning_vi': 'Gỡ lỗi',            'meaning_en': 'The process of finding and fixing errors in code', 'difficulty': 'easy',   'examples': [{'sentence_en': 'He spent hours debugging the authentication module.', 'sentence_vi': 'Anh ấy dành nhiều giờ gỡ lỗi module xác thực.'}]},
        {'id': 7,  'word': 'Compile',       'pronunciation': '/kəmˈpaɪl/',       'word_type': 'verb',      'meaning_vi': 'Biên dịch',          'meaning_en': 'To translate source code into machine code', 'difficulty': 'medium', 'examples': [{'sentence_en': 'Compile the code before running the program.', 'sentence_vi': 'Biên dịch code trước khi chạy chương trình.'}]},
        {'id': 8,  'word': 'Syntax',        'pronunciation': '/ˈsɪn.tæks/',      'word_type': 'noun',      'meaning_vi': 'Cú pháp',            'meaning_en': 'The set of rules defining correct code structure', 'difficulty': 'easy',   'examples': [{'sentence_en': 'Always check the syntax before submitting.', 'sentence_vi': 'Luôn kiểm tra cú pháp trước khi nộp.'}]},
        {'id': 9,  'word': 'Encapsulation', 'pronunciation': '/ɪnˌkæp.sjʊˈleɪ.ʃən/', 'word_type': 'noun', 'meaning_vi': 'Đóng gói',          'meaning_en': 'Bundling data and methods within a single unit', 'difficulty': 'hard',   'examples': [{'sentence_en': 'Encapsulation hides the internal state of an object.', 'sentence_vi': 'Đóng gói che giấu trạng thái nội bộ của đối tượng.'}]},
        {'id': 10, 'word': 'Inheritance',   'pronunciation': '/ɪnˈher.ɪ.tənts/', 'word_type': 'noun',     'meaning_vi': 'Kế thừa',            'meaning_en': 'A class inheriting properties from another class', 'difficulty': 'medium', 'examples': [{'sentence_en': 'Inheritance promotes code reusability.', 'sentence_vi': 'Kế thừa thúc đẩy tái sử dụng code.'}]},
        {'id': 11, 'word': 'Polymorphism',  'pronunciation': '/ˌpɒl.iˈmɔː.fɪ.zəm/', 'word_type': 'noun',  'meaning_vi': 'Đa hình',            'meaning_en': 'The ability of objects to take on many forms', 'difficulty': 'hard',   'examples': [{'sentence_en': 'Polymorphism allows methods to behave differently.', 'sentence_vi': 'Đa hình cho phép các phương thức hoạt động khác nhau.'}]},
        {'id': 12, 'word': 'Abstraction',   'pronunciation': '/æbˈstræk.ʃən/',   'word_type': 'noun',      'meaning_vi': 'Trừu tượng hóa',     'meaning_en': 'Hiding complex details and showing essentials', 'difficulty': 'hard',   'examples': [{'sentence_en': 'Abstraction simplifies complex systems.', 'sentence_vi': 'Trừu tượng hóa đơn giản hóa các hệ thống phức tạp.'}]},
    ],
    2: [  # Database
        {'id': 13, 'word': 'Query',         'pronunciation': '/ˈkwɪər.i/',       'word_type': 'noun',      'meaning_vi': 'Truy vấn',           'meaning_en': 'A request for data from a database', 'difficulty': 'easy',   'examples': [{'sentence_en': 'The query returned 500 records in one second.', 'sentence_vi': 'Truy vấn trả về 500 bản ghi trong một giây.'}]},
        {'id': 14, 'word': 'Schema',        'pronunciation': '/ˈskiː.mə/',        'word_type': 'noun',      'meaning_vi': 'Lược đồ',            'meaning_en': 'The structure defining data organization', 'difficulty': 'medium', 'examples': [{'sentence_en': 'Define the database schema before development.', 'sentence_vi': 'Xác định lược đồ cơ sở dữ liệu trước khi phát triển.'}]},
        {'id': 15, 'word': 'Primary Key',   'pronunciation': '/ˈpraɪ.mər.i kiː/', 'word_type': 'noun',     'meaning_vi': 'Khóa chính',         'meaning_en': 'A unique identifier for each record', 'difficulty': 'easy',   'examples': [{'sentence_en': 'The id column serves as the primary key.', 'sentence_vi': 'Cột id đóng vai trò là khóa chính.'}]},
        {'id': 16, 'word': 'Foreign Key',   'pronunciation': '/ˈfɒr.ɪn kiː/',    'word_type': 'noun',      'meaning_vi': 'Khóa ngoại',         'meaning_en': 'A field linking two tables together', 'difficulty': 'medium', 'examples': [{'sentence_en': 'A foreign key references the primary key of another table.', 'sentence_vi': 'Khóa ngoại tham chiếu đến khóa chính của bảng khác.'}]},
        {'id': 17, 'word': 'Join',          'pronunciation': '/dʒɔɪn/',           'word_type': 'verb',      'meaning_vi': 'Kết nối bảng',       'meaning_en': 'Combining rows from two or more tables', 'difficulty': 'easy',   'examples': [{'sentence_en': 'Use JOIN to combine data from multiple tables.', 'sentence_vi': 'Sử dụng JOIN để kết hợp dữ liệu từ nhiều bảng.'}]},
    ],
}

# database ngu phap, vi chi hien thi ra ben ngoai nen khong can luu tru va xu ly logic
GRAMMAR_RULES = [
    {'id': 1, 'title': 'Simple Present Tense', 'title_vi': 'Thì Hiện Tại Đơn', 'category': 'Tenses',
     'content': '''<div class="grammar-content">
        <p>Dùng để diễn tả thói quen, sự thật hiển nhiên và trạng thái hiện tại.</p>
        <div class="formula-box"><strong>Cấu trúc:</strong> Subject + V(s/es) + Object</div>
        <h6 class="mt-3">Ví dụ trong CNTT:</h6>
        <ul>
            <li>The program <em class="text-primary">runs</em> successfully on Windows 11.</li>
            <li>Developers <em class="text-primary">write</em> clean and maintainable code.</li>
            <li>The server <em class="text-primary">processes</em> thousands of requests per second.</li>
        </ul>
    </div>'''},
    {'id': 2, 'title': 'Present Continuous Tense', 'title_vi': 'Thì Hiện Tại Tiếp Diễn', 'category': 'Tenses',
     'content': '''<div class="grammar-content">
        <p>Dùng cho hành động đang xảy ra hoặc tình trạng tạm thời.</p>
        <div class="formula-box"><strong>Cấu trúc:</strong> Subject + is/am/are + V-ing + Object</div>
        <h6 class="mt-3">Ví dụ trong CNTT:</h6>
        <ul>
            <li>The system <em class="text-primary">is processing</em> your request now.</li>
            <li>We <em class="text-primary">are currently developing</em> a new microservice.</li>
            <li>The team <em class="text-primary">is implementing</em> the authentication module.</li>
        </ul>
    </div>'''},
    {'id': 3, 'title': 'Modal Verbs', 'title_vi': 'Động Từ Khiếm Khuyết', 'category': 'Modals',
     'content': '''<div class="grammar-content">
        <p>Dùng để diễn đạt khả năng, khả dĩ, cho phép hoặc nghĩa vụ.</p>
        <div class="formula-box"><strong>Động từ thường dùng:</strong> can, could, may, might, must, should, will, would</div>
        <h6 class="mt-3">Ví dụ trong CNTT:</h6>
        <ul>
            <li>You <em class="text-primary">should</em> backup your data regularly.</li>
            <li>The API <em class="text-primary">can</em> handle 1,000 requests per second.</li>
            <li>Users <em class="text-primary">must</em> authenticate before accessing the system.</li>
        </ul>
    </div>'''},
    {'id': 4, 'title': 'Passive Voice', 'title_vi': 'Câu Bị Động', 'category': 'Voice',
     'content': '''<div class="grammar-content">
        <p>Dùng khi chủ thể nhận hành động hoặc khi tác nhân không quan trọng.</p>
        <div class="formula-box"><strong>Cấu trúc:</strong> Subject + is/are/was/were + Past Participle</div>
        <h6 class="mt-3">Ví dụ trong CNTT:</h6>
        <ul>
            <li>The code <em class="text-primary">was reviewed</em> by the senior developer.</li>
            <li>Data <em class="text-primary">is encrypted</em> before transmission.</li>
            <li>The bug <em class="text-primary">has been fixed</em> in the latest release.</li>
        </ul>
    </div>'''},
    {'id': 5, 'title': 'Conditional Sentences', 'title_vi': 'Câu Điều Kiện', 'category': 'Conditionals',
     'content': '''<div class="grammar-content">
        <p>Diễn đạt điều kiện và hệ quả của nó.</p>
        <div class="formula-box"><strong>Type 1:</strong> If + Present Simple, will + V</div>
        <div class="formula-box mt-2"><strong>Type 2:</strong> If + Past Simple, would + V</div>
        <h6 class="mt-3">Ví dụ trong CNTT:</h6>
        <ul>
            <li><em>If</em> you run this code, it <em class="text-primary">will</em> throw a NullPointerException.</li>
            <li><em>If</em> I had more RAM, the application <em class="text-primary">would run</em> much faster.</li>
        </ul>
    </div>'''},
]

# database tu vung hien thi tren trang web moi ngay
WORD_OF_DAY = {'id': 1, 'word': 'Algorithm', 'pronunciation': '/ˈæl.ɡə.rɪ.ðəm/', 'word_type': 'noun',
               'meaning_vi': 'Thuật toán', 'meaning_en': 'A step-by-step procedure for solving a problem',
               'examples': [{'sentence_en': 'The sorting algorithm runs in O(n log n) time.',
                             'sentence_vi': 'Thuật toán sắp xếp chạy với độ phức tạp O(n log n).'}]}

# database users/admin
USERS = {
    'admin':    {'id': 1, 'username': 'admin',    'password': '123456789',  'full_name': 'Administrator', 'email': 'admin@gmail.com',   'role': 'admin',  'streak': 7},
    'nhatlong':     {'id': 2, 'username': 'nhatlong',     'password': '123456789',   'full_name': 'Huynh Nguyen Nhat Long','email': 'demo@gmail.com',  'role': 'user',   'streak': 3},
}

# cac function
def get_topic(topic_id):
    return next((t for t in TOPICS if t['id'] == topic_id), None)

def get_vocabulary(topic_id):
    return VOCABULARY.get(topic_id, [])

def login_required(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            flash('Vui lòng đăng nhập để tiếp tục!', 'warning')
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated

def admin_required(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        if session.get('role') != 'admin':
            flash('Bạn không có quyền truy cập trang này!', 'danger')
            return redirect(url_for('index'))
        return f(*args, **kwargs)
    return decorated

# cac route lien quan den cac function

# route trang menu
@app.route('/')
def index():
    today = date.today().strftime('%d/%m/%Y')
    return render_template('index.html',
                           topics=TOPICS[:8],
                           word_of_day=WORD_OF_DAY,
                           current_date=today)

@app.route('/topics')
def topics_list():
    return render_template('topics/list.html', topics=TOPICS)

@app.route('/topics/<int:topic_id>')
def topic_detail(topic_id):
    topic = get_topic(topic_id)
    if not topic:
        flash('Không tìm thấy chủ đề này!', 'danger')
        return redirect(url_for('topics_list'))

    vocabulary = get_vocabulary(topic_id)
    return render_template('topics/detail.html',
                           topic=topic,
                           vocabulary=vocabulary,
                           total_words=len(vocabulary),
                           quiz_count=topic.get('quiz_count', 0))

@app.route('/vocabulary/<int:topic_id>')
def vocabulary_list(topic_id):
    topic = get_topic(topic_id)
    vocabulary = get_vocabulary(topic_id)

    search = request.args.get('search', '')
    filter_mode = request.args.get('filter', 'all')

    if search:
        vocabulary = [v for v in vocabulary if search.lower() in v['word'].lower() or search.lower() in v['meaning_vi'].lower()]

    return render_template('vocabulary/list.html',
                           topic=topic,
                           vocabulary=vocabulary,
                           search=search,
                           filter_mode=filter_mode,
                           vocabulary_json=json.dumps(vocabulary))

# route flashcard
@app.route('/flashcard')
def flashcard_home():
    # Redirect to first topic or selection
    return render_template('flashcard/index.html',
                           topic=TOPICS[0],
                           vocabulary=VOCABULARY.get(1, []),
                           vocabulary_json=json.dumps(VOCABULARY.get(1, [])))

@app.route('/flashcard/<int:topic_id>')
def flashcard_topic(topic_id):
    topic = get_topic(topic_id)
    vocabulary = get_vocabulary(topic_id)

    return render_template('flashcard/index.html',
                           topic=topic,
                           vocabulary=vocabulary,
                           vocabulary_json=json.dumps(vocabulary))

# route quiz
QUIZ_QUESTIONS = {
    1: [  # Programming
        {'id': 1, 'type': 'multiple_choice', 'difficulty': 'easy',
         'question': 'What does "Algorithm" mean in Vietnamese?',
         'options': ['A. Biến số', 'B. Thuật toán', 'C. Hàm số', 'D. Vòng lặp'],
         'correct': 'B', 'explanation': 'Algorithm (Thuật toán) là quy trình từng bước để giải quyết vấn đề.'},
        {'id': 2, 'type': 'fill_blank', 'difficulty': 'easy',
         'question': 'A _______ is a named storage location that can hold a value.',
         'options': None, 'correct': 'variable', 'explanation': 'Variable là vùng nhớ có tên, lưu giá trị có thể thay đổi.'},
        {'id': 3, 'type': 'multiple_choice', 'difficulty': 'medium',
         'question': '"Encapsulation" is a concept of which OOP principle?',
         'options': ['A. Functional Programming', 'B. Object-Oriented Programming', 'C. Procedural Programming', 'D. Event-Driven'],
         'correct': 'B', 'explanation': 'Encapsulation là một trong 4 tính chất của OOP.'},
        {'id': 4, 'type': 'write', 'difficulty': 'easy',
         'question': 'Dịch sang tiếng Anh: "Hàm" trong lập trình',
         'options': None, 'correct': 'function', 'explanation': 'Function là khối code tái sử dụng thực hiện một tác vụ cụ thể.'},
        {'id': 5, 'type': 'multiple_choice', 'difficulty': 'hard',
         'question': 'What does "Polymorphism" allow in OOP?',
         'options': ['A. Code to run faster', 'B. Objects to take multiple forms', 'C. Memory management', 'D. Parallel execution'],
         'correct': 'B', 'explanation': 'Polymorphism cho phép đối tượng có nhiều dạng khác nhau.'},
    ]
}

@app.route('/quiz')
def quiz_home():
    return render_template('quiz/index.html',
                           topic=TOPICS[0],
                           questions_json=json.dumps(QUIZ_QUESTIONS.get(1, [])))

@app.route('/quiz/<int:topic_id>')
def quiz_topic(topic_id):
    topic = get_topic(topic_id)
    questions = QUIZ_QUESTIONS.get(topic_id, QUIZ_QUESTIONS.get(1, []))

    return render_template('quiz/index.html',
                           topic=topic,
                           questions_json=json.dumps(questions))

@app.route('/quiz/result')
def quiz_result():
    return render_template('quiz/result.html')

# route grammar
@app.route('/grammar')
def grammar():
    return render_template('grammar/index.html', grammar_rules=GRAMMAR_RULES)

# route login (auth)
@app.route('/login', methods=['GET', 'POST'])
def login():
    if session.get('user_id'):
        return redirect(url_for('dashboard'))

    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '').strip()

        user = USERS.get(username)
        if user and user['password'] == password:
            session['user_id'] = user['id']
            session['username'] = user['username']
            session['full_name'] = user['full_name']
            session['role'] = user['role']
            session['streak'] = user.get('streak', 0)
            flash(f'Chào mừng trở lại, {user["full_name"]}! 🎉', 'success')
            return redirect(url_for('dashboard'))
        else:
            flash('Tên đăng nhập hoặc mật khẩu không đúng!', 'danger')

    return render_template('auth/login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if session.get('user_id'):
        return redirect(url_for('dashboard'))

    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        email = request.form.get('email', '').strip()
        password = request.form.get('password', '').strip()
        confirm = request.form.get('confirm_password', '').strip()
        full_name = request.form.get('full_name', '').strip()

        if username in USERS:
            flash('Tên đăng nhập đã tồn tại!', 'danger')
        elif password != confirm:
            flash('Mật khẩu không khớp!', 'danger')
        elif len(password) < 6:
            flash('Mật khẩu phải có ít nhất 6 ký tự!', 'danger')
        else:
            new_id = max(u['id'] for u in USERS.values()) + 1
            USERS[username] = {
                'id': new_id, 'username': username, 'email': email,
                'password': password, 'full_name': full_name or username,
                'role': 'user', 'streak': 0
            }
            flash('Đăng ký thành công! Vui lòng đăng nhập.', 'success')
            return redirect(url_for('login'))

    return render_template('auth/register.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('Đã đăng xuất thành công!', 'info')
    return redirect(url_for('index'))

@app.route('/forgot-password')
def forgot_password():
    return render_template('auth/login.html')

# route dashboard and user
@app.route('/dashboard')
@login_required
def dashboard():
    today = date.today()
    week_labels = [(today - timedelta(days=6-i)).strftime('%d/%m') for i in range(7)]
    weekly_data = [3, 7, 5, 9, 6, 4, 8]  # demo du lieu

    return render_template('dashboard/index.html',
                           word_of_day=WORD_OF_DAY,
                           streak=session.get('streak', 0),
                           longest_streak=10,
                           total_learned=42,
                           quiz_done=15,
                           avg_score=78,
                           topics_done=3,
                           today_learned=6,
                           daily_goal=10,
                           weekly_data=weekly_data,
                           week_labels=week_labels)

@app.route('/statistics')
@login_required
def statistics():
    return render_template('statistics/index.html')

@app.route('/profile')
@login_required
def profile():
    return render_template('profile/index.html')

# route admin
@app.route('/admin')
@login_required
@admin_required
def admin_dashboard():
    return render_template('admin/dashboard.html',
                           total_users=len(USERS),
                           total_words=sum(t['word_count'] for t in TOPICS),
                           total_topics=len(TOPICS),
                           total_quizzes=sum(t['quiz_count'] for t in TOPICS))

@app.route('/admin/users')
@login_required
@admin_required
def admin_users():
    return render_template('admin/users.html', users=list(USERS.values()))

@app.route('/admin/vocabulary')
@login_required
@admin_required
def admin_vocabulary():
    all_vocab = []
    for tid, words in VOCABULARY.items():
        topic = get_topic(tid)
        for w in words:
            all_vocab.append({**w, 'topic_name': topic['name'] if topic else '?'})
    return render_template('admin/vocabulary.html', vocabulary=all_vocab, topics=TOPICS)

@app.route('/admin/topics')
@login_required
@admin_required
def admin_topics():
    return render_template('admin/topics.html', topics=TOPICS)

@app.route('/admin/quiz')
@login_required
@admin_required
def admin_quiz():
    all_q = []
    for tid, qs in QUIZ_QUESTIONS.items():
        topic = get_topic(tid)
        for q in qs:
            all_q.append({**q, 'topic_name': topic['name'] if topic else '?'})
    return render_template('admin/quiz.html', questions=all_q, topics=TOPICS)

#
@app.route('/api/vocabulary/mark-learned', methods=['POST'])
def api_mark_learned():
    data = request.get_json()
    return jsonify({'success': True, 'message': 'Marked as learned'})

@app.route('/api/vocabulary/difficult', methods=['POST'])
def api_toggle_difficult():
    data = request.get_json()
    return jsonify({'success': True, 'message': 'Toggled difficult'})

@app.route('/api/quiz/submit', methods=['POST'])
def api_quiz_submit():
    data = request.get_json()
    return jsonify({'success': True, 'score': data.get('score', 0)})

@app.route('/api/word-of-day')
def api_word_of_day():
    return jsonify(WORD_OF_DAY)

@app.route('/api/topics')
def api_topics():
    return jsonify(TOPICS)

@app.route('/api/vocabulary/<int:topic_id>')
def api_vocabulary(topic_id):
    return jsonify(get_vocabulary(topic_id))

# xu ly error
@app.errorhandler(404)
def not_found(e):
    return render_template('base.html'), 404

@app.errorhandler(403)
def forbidden(e):
    return render_template('base.html'), 403

@app.errorhandler(500)
def server_error(e):
    return render_template('base.html'), 500

# bo xu ly
@app.context_processor
def inject_globals():
    return {
        'current_year': datetime.now().year,
        'current_date': date.today().strftime('%d/%m/%Y'),
        'topics_nav': TOPICS[:5]
    }

# run project
if __name__ == '__main__':
    print("=" * 55)
    print("  [START] IT-Vocab Server Starting...")
    print("  [URL]   http://localhost:5000")
    print("  [ADMIN] admin / admin123")
    print("  [USER]  demo  / demo123")
    print("=" * 55)
    app.run(debug=True, host='0.0.0.0', port=5000) 
